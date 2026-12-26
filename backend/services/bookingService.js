import pool from '../config/db.js';
import crypto from 'node:crypto';

import {
  SEAT_HOLD_DURATION_MINUTES,
  OFFLINE_PAYMENT_REVIEW_HOLD_MINUTES,
  MAX_TICKETS_PER_BOOKING,
} from './eventConfigService.js';

import {
  buildCurrentEventConfigurationSnapshotForNewBooking,
} from './bookingEventConfigurationSnapshotService.js';

import {
  assertBookingStatusTransitionAllowed,
  BookingStatusTransitionError,
} from './bookingPaymentLifecycleRules.js';

export const BOOKING_HOLD_DURATION_MINUTES = SEAT_HOLD_DURATION_MINUTES;
export const SEAT_CAPACITY_ROW_ID = 1;

export class SoldOutError extends Error {
  constructor(seatsRemaining) {
    super('Event is sold out');
    this.name = 'SoldOutError';
    this.code = 'SOLD_OUT';
    this.seatsRemaining = seatsRemaining;
  }
}

export class BookingNotFoundError extends Error {
  constructor(bookingId) {
    super(`Booking not found for id ${bookingId}`);
    this.name = 'BookingNotFoundError';
    this.code = 'BOOKING_NOT_FOUND';
  }
}

export class InvalidBookingTicketCountError extends Error {
  constructor(ticketCount) {
    super(`A booking must contain between 1 and ${MAX_TICKETS_PER_BOOKING} tickets, got ${ticketCount}`);
    this.name = 'InvalidBookingTicketCountError';
    this.code = 'INVALID_TICKET_COUNT';
    this.ticketCount = ticketCount;
  }
}

export function generateBookingReferenceCode(length = 6) {
  const referenceAlphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  const randomBytes = new Uint8Array(length);
  crypto.getRandomValues(randomBytes);
  return Array.from(
    randomBytes,
    (byte) => referenceAlphabet[byte % referenceAlphabet.length]
  ).join('');
}

async function fetchActiveSeatHoldCount(client = pool, excludedBookingIds = []) {
  const normalizedExcludedIds = Array.isArray(excludedBookingIds)
    ? excludedBookingIds
    : excludedBookingIds == null
      ? []
      : [excludedBookingIds];
  const result = await client.query(
    `SELECT COUNT(*)::INT AS active_holds
       FROM bookings
      WHERE status = 'pending' AND expires_at > now()
        AND NOT (id = ANY($1::bigint[]))`,
    [normalizedExcludedIds]
  );
  return result.rows[0].active_holds;
}

export async function fetchBookingGroupRecordsByBookingId(
  bookingId,
  client = pool,
  { lockForUpdate = false } = {}
) {
  const lockClause = lockForUpdate ? 'FOR UPDATE OF group_member' : '';
  const result = await client.query(
    `SELECT group_member.*
       FROM bookings AS group_member
      WHERE group_member.booking_group_id = (
              SELECT requested_booking.booking_group_id
                FROM bookings AS requested_booking
               WHERE requested_booking.id = $1
            )
      ORDER BY group_member.id ASC
      ${lockClause}`,
    [bookingId]
  );
  return result.rows;
}

export async function fetchEventAvailabilitySnapshot() {
  // One round trip instead of two: the capacity row and the live hold count are
  // read together, so the availability banner stays a single query per request.
  const availabilityResult = await pool.query(
    `SELECT sc.confirmed_count,
            sc.cap,
            (SELECT COUNT(*)::INT
               FROM bookings b
              WHERE b.status = 'pending' AND b.expires_at > now()) AS active_seat_holds
       FROM seat_capacity sc
      WHERE sc.id = $1`,
    [SEAT_CAPACITY_ROW_ID]
  );
  const capacityRow = availabilityResult.rows[0];
  if (!capacityRow) {
    throw new Error('Seat capacity row is missing');
  }

  const confirmedCount = Number(capacityRow.confirmed_count);
  const { cap } = capacityRow;
  const activeSeatHolds = capacityRow.active_seat_holds;
  const seatsHeld = confirmedCount + activeSeatHolds;
  const seatsRemaining = Math.max(cap - seatsHeld, 0);
  const isSoldOut = seatsRemaining <= 0;

  return {
    eventStatus: isSoldOut ? 'sold_out' : 'open',
    confirmedCount,
    activeSeatHolds,
    seatsRemaining,
    isSoldOut,
  };
}

export async function checkSeatAvailabilityBeforeBooking() {
  const snapshot = await fetchEventAvailabilitySnapshot();
  if (snapshot.isSoldOut) {
    throw new SoldOutError(snapshot.seatsRemaining);
  }
  return snapshot;
}

export async function createBookingGroupWithActiveSeatHolds(
  attendees,
  sharedBookingDetails = {}
) {
  if (
    !Array.isArray(attendees) ||
    attendees.length < 1 ||
    attendees.length > MAX_TICKETS_PER_BOOKING
  ) {
    throw new InvalidBookingTicketCountError(Array.isArray(attendees) ? attendees.length : 0);
  }

  // Resolve before opening the transaction so the snapshot read does not hold
  // the seat-capacity lock on a second connection.
  const eventConfigurationSnapshot =
    await buildCurrentEventConfigurationSnapshotForNewBooking();

  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const capacityLock = await client.query(
      'SELECT confirmed_count, cap FROM seat_capacity WHERE id = $1 FOR UPDATE',
      [SEAT_CAPACITY_ROW_ID]
    );
    if (!capacityLock.rows[0]) {
      throw new Error('Seat capacity row is missing');
    }
    const { confirmed_count: confirmedCount, cap } = capacityLock.rows[0];

    // Count the competing holds on the transaction's own connection. Counting
    // through the pool would read a different snapshot while this transaction
    // holds the capacity lock.
    const activeHolds = await fetchActiveSeatHoldCount(client);
    const seatsHeld = confirmedCount + activeHolds;
    const seatsRemaining = Math.max(cap - seatsHeld, 0);

    if (seatsRemaining < attendees.length) {
      throw new SoldOutError(seatsRemaining);
    }

    const bookingGroupId = crypto.randomUUID();
    const utmSourceValue = sharedBookingDetails.utm_source?.trim() || null;
    const createdBookings = [];

    for (const attendeeDetails of attendees) {
      const bookingReferenceCode = generateBookingReferenceCode();
      const result = await client.query(
        `INSERT INTO bookings
           (ref, full_name, phone_number, email, utm_source,
            event_configuration_snapshot, booking_group_id)
         VALUES ($1, $2, $3, $4, $5, $6, $7)
         RETURNING *`,
        [
          bookingReferenceCode,
          attendeeDetails.full_name,
          attendeeDetails.phone_number,
          attendeeDetails.email,
          utmSourceValue,
          JSON.stringify(eventConfigurationSnapshot),
          bookingGroupId,
        ]
      );
      createdBookings.push(result.rows[0]);
    }

    await client.query('COMMIT');
    return createdBookings;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export async function createBookingRecordWithActiveSeatHold(attendeeDetails) {
  const createdBookings = await createBookingGroupWithActiveSeatHolds([attendeeDetails], {
    utm_source: attendeeDetails.utm_source,
  });
  return createdBookings[0];
}

export async function fetchBookingRecordById(bookingId) {
  const result = await pool.query('SELECT * FROM bookings WHERE id = $1', [bookingId]);
  return result.rows[0] ?? null;
}

export async function fetchBookingRecordByReferenceCode(bookingReferenceCode) {
  const result = await pool.query('SELECT * FROM bookings WHERE ref = $1', [bookingReferenceCode]);
  return result.rows[0] ?? null;
}

// The attendee has no account, so the booking reference is the ownership
// proof. A write addressed by the sequential booking id must present it.
export async function fetchBookingRecordByIdAndReferenceCode(
  bookingId,
  bookingReferenceCode
) {
  const result = await pool.query(
    'SELECT * FROM bookings WHERE id = $1 AND ref = $2',
    [bookingId, String(bookingReferenceCode ?? '').trim().toUpperCase()]
  );
  return result.rows[0] ?? null;
}

// Attendees can book more than once with the same contact details, so the
// contact searches return every candidate and let the caller decide whether a
// single booking can be resolved safely.
export async function fetchBookingRecordsByEmailAddress(attendeeEmailAddress) {
  const result = await pool.query(
    `SELECT * FROM bookings
      WHERE lower(email) = lower($1)
      ORDER BY created_at DESC
      LIMIT 20`,
    [attendeeEmailAddress]
  );
  return result.rows;
}

export async function fetchBookingRecordsByPhoneNumber(attendeePhoneNumberDigits) {
  const result = await pool.query(
    `SELECT * FROM bookings
      WHERE right(regexp_replace(phone_number, '[^0-9]', '', 'g'), 9) = $1
      ORDER BY created_at DESC
      LIMIT 20`,
    [attendeePhoneNumberDigits]
  );
  return result.rows;
}

export async function fetchBookingRecordsByAttendeeNameFragment(attendeeNameFragment) {
  const escapedNameFragment = attendeeNameFragment.replace(/[\\%_]/g, '\\$&');
  const result = await pool.query(
    `SELECT * FROM bookings
      WHERE full_name ILIKE '%' || $1 || '%' ESCAPE '\\'
      ORDER BY created_at DESC
      LIMIT 20`,
    [escapedNameFragment]
  );
  return result.rows;
}

// Every booking status change goes through here, so the allowed moves live in
// one place. A raw setter used to let an admin edit a paid booking back to
// "pending", which released the seat without any refund record.
export async function updateBookingStatus(bookingId, newBookingStatus) {
  const bookingGroupRecords = await fetchBookingGroupRecordsByBookingId(bookingId);
  const requestedBookingRecord = bookingGroupRecords.find(
    (bookingRecord) => Number(bookingRecord.id) === Number(bookingId)
  );
  if (!requestedBookingRecord) {
    throw new BookingNotFoundError(bookingId);
  }

  if (bookingGroupRecords.every((bookingRecord) => bookingRecord.status === newBookingStatus)) {
    return requestedBookingRecord;
  }

  for (const bookingRecord of bookingGroupRecords) {
    if (bookingRecord.status !== newBookingStatus) {
      assertBookingStatusTransitionAllowed(bookingRecord.status, newBookingStatus);
    }
  }

  const result = await pool.query(
    `UPDATE bookings
        SET status = $1, updated_at = now()
      WHERE id = ANY($2::bigint[])
      RETURNING *`,
    [newBookingStatus, bookingGroupRecords.map((bookingRecord) => bookingRecord.id)]
  );

  if (result.rows.length !== bookingGroupRecords.length) {
    throw new BookingStatusTransitionError(
      requestedBookingRecord.status,
      newBookingStatus
    );
  }

  return (
    result.rows.find((bookingRecord) => Number(bookingRecord.id) === Number(bookingId)) ??
    result.rows[0]
  );
}

export async function expireAllExpiredSeatHolds() {
  const result = await pool.query(
    `UPDATE bookings
        SET status = 'expired'
      WHERE status = 'pending'
        AND booking_group_id IN (
          SELECT booking_group_id
            FROM bookings
           WHERE status = 'pending' AND expires_at <= now()
        )
      RETURNING id`
  );
  return result.rows.length;
}

// Seat confirmation that runs inside a caller-owned transaction, so a payment
// confirmation can record the money, the seat and the receipt atomically.
//
// The hold being confirmed is excluded from the hold count: it is about to
// become a confirmed seat, so counting it as a competing hold would make the
// last available seat impossible to confirm. A booking that already lapsed
// (status 'expired') is still confirmable, which is what makes a payment that
// arrives after the hold expired worth honouring. A cancelled booking is never
// silently revived.
export async function confirmBookingSeatWithinClientCapacity(client, bookingId) {
  const capacityLock = await client.query(
    'SELECT confirmed_count, cap FROM seat_capacity WHERE id = $1 FOR UPDATE',
    [SEAT_CAPACITY_ROW_ID]
  );
  if (!capacityLock.rows[0]) {
    throw new Error('Seat capacity row is missing');
  }
  const { confirmed_count: confirmedCount, cap } = capacityLock.rows[0];

  const bookingGroupRecords = await fetchBookingGroupRecordsByBookingId(bookingId, client, {
    lockForUpdate: true,
  });
  if (
    bookingGroupRecords.length === 0 ||
    bookingGroupRecords.some(
      (bookingRecord) => !['pending', 'expired'].includes(bookingRecord.status)
    )
  ) {
    return { seatConfirmed: false, reason: 'BOOKING_NOT_CONFIRMABLE' };
  }

  const groupBookingIds = bookingGroupRecords.map((bookingRecord) => bookingRecord.id);
  const otherActiveHolds = await fetchActiveSeatHoldCount(client, groupBookingIds);
  const seatsRemaining = cap - (confirmedCount + otherActiveHolds);
  if (seatsRemaining < bookingGroupRecords.length) {
    return { seatConfirmed: false, reason: 'NO_SEAT_AVAILABLE', seatsRemaining: Math.max(seatsRemaining, 0) };
  }

  const confirmedBookingResult = await client.query(
    `UPDATE bookings
        SET status = 'confirmed', updated_at = now()
      WHERE id = ANY($1::bigint[])
        AND status IN ('pending', 'expired')
      RETURNING *`,
    [groupBookingIds]
  );

  if (confirmedBookingResult.rows.length !== bookingGroupRecords.length) {
    return { seatConfirmed: false, reason: 'BOOKING_NOT_CONFIRMABLE' };
  }

  const confirmedRequestedBooking =
    confirmedBookingResult.rows.find((bookingRecord) => Number(bookingRecord.id) === Number(bookingId)) ??
    confirmedBookingResult.rows[0];
  return {
    seatConfirmed: true,
    bookingRecord: confirmedRequestedBooking,
    bookingRecords: confirmedBookingResult.rows,
  };
}

export function cancelBookingSeatWithinClient(client, bookingId) {
  return client.query(
    `UPDATE bookings
        SET status = 'cancelled', updated_at = now()
      WHERE booking_group_id = (
              SELECT booking_group_id FROM bookings WHERE id = $1
            )
        AND status <> 'cancelled'
      RETURNING *`,
    [bookingId]
  );
}

export async function confirmBookingSeatWithinCapacity(bookingId) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const confirmationOutcome = await confirmBookingSeatWithinClientCapacity(client, bookingId);

    if (!confirmationOutcome.seatConfirmed) {
      if (confirmationOutcome.reason === 'BOOKING_NOT_CONFIRMABLE') {
        await client.query('ROLLBACK');
        throw new BookingNotFoundError(bookingId);
      }
      await cancelBookingSeatWithinClient(client, bookingId);
      await client.query('COMMIT');
      throw new SoldOutError(confirmationOutcome.seatsRemaining);
    }

    await client.query('COMMIT');
    return confirmationOutcome.bookingRecord;
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

export async function reactivateExpiredBookingSeatHold(bookingId) {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const capacityLock = await client.query(
      'SELECT confirmed_count, cap FROM seat_capacity WHERE id = $1 FOR UPDATE',
      [SEAT_CAPACITY_ROW_ID]
    );
    if (!capacityLock.rows[0]) {
      throw new Error('Seat capacity row is missing');
    }
    const { confirmed_count: confirmedCount, cap } = capacityLock.rows[0];

    const bookingGroupRecords = await fetchBookingGroupRecordsByBookingId(bookingId, client, {
      lockForUpdate: true,
    });
    const requestedBookingRecord = bookingGroupRecords.find(
      (bookingRecord) => Number(bookingRecord.id) === Number(bookingId)
    );
    if (!requestedBookingRecord) {
      throw new BookingNotFoundError(bookingId);
    }
    if (bookingGroupRecords.some((bookingRecord) => bookingRecord.status !== 'expired')) {
      throw new BookingNotExpiredError(bookingId);
    }

    const groupBookingIds = bookingGroupRecords.map((bookingRecord) => bookingRecord.id);
    const otherActiveHolds = await fetchActiveSeatHoldCount(client, groupBookingIds);
    const seatsRemaining = cap - (confirmedCount + otherActiveHolds);
    if (seatsRemaining < bookingGroupRecords.length) {
      throw new SoldOutError(Math.max(seatsRemaining, 0));
    }

    const result = await client.query(
      `UPDATE bookings
          SET status = 'pending',
              expires_at = now() + make_interval(mins => $2),
              updated_at = now()
        WHERE id = ANY($1::bigint[])
        RETURNING *`,
      [groupBookingIds, BOOKING_HOLD_DURATION_MINUTES]
    );

    await client.query('COMMIT');
    return (
      result.rows.find((bookingRecord) => Number(bookingRecord.id) === Number(bookingId)) ??
      result.rows[0] ??
      null
    );
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {});
    throw error;
  } finally {
    client.release();
  }
}

// A Lipa Namba payer has already sent money by the time a receipt exists, so
// the seat must stay reserved while an admin reviews the proof. The normal
// 15-minute hold is too short for that manual step.
export async function extendBookingSeatHoldForOfflinePaymentReview(bookingId) {
  const bookingGroupRecords = await fetchBookingGroupRecordsByBookingId(bookingId);
  const bookingRecord = bookingGroupRecords.find(
    (groupMemberRecord) => Number(groupMemberRecord.id) === Number(bookingId)
  );
  if (!bookingRecord) {
    throw new BookingNotFoundError(bookingId);
  }

  if (bookingRecord.status === 'confirmed') {
    return true;
  }
  if (bookingRecord.status === 'cancelled') {
    return false;
  }

  if (bookingRecord.status === 'expired') {
    try {
      await reactivateExpiredBookingSeatHold(bookingId);
    } catch (error) {
      if (error instanceof SoldOutError) {
        return false;
      }
      if (!(error instanceof BookingNotExpiredError)) {
        throw error;
      }
    }
  }

  const extensionResult = await pool.query(
    `UPDATE bookings
        SET expires_at = now() + make_interval(mins => $2),
            updated_at = now()
      WHERE booking_group_id = (
              SELECT booking_group_id FROM bookings WHERE id = $1
            )
        AND status = 'pending'
      RETURNING id`,
    [bookingId, OFFLINE_PAYMENT_REVIEW_HOLD_MINUTES]
  );

  return extensionResult.rowCount > 0;
}

export class BookingNotExpiredError extends Error {
  constructor(bookingId) {
    super(`Booking ${bookingId} is not in the expired state and cannot be reactivated`);
    this.name = 'BookingNotExpiredError';
    this.code = 'BOOKING_NOT_EXPIRED';
  }
}
