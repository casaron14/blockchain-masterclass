import pool from '../config/db.js';

import { fetchBookingRecordByReferenceCode } from './bookingService.js';
import { fetchPaymentRecordByBookingId } from './paymentService.js';
import { canAttendeeAccessTicketForBooking } from './bookingPaymentLifecycleRules.js';

export const CHECK_IN_OUTCOME_CHECKED_IN = 'checked_in';
export const CHECK_IN_OUTCOME_ALREADY_CHECKED_IN = 'already_checked_in';
export const CHECK_IN_OUTCOME_BOOKING_NOT_FOUND = 'booking_not_found';
export const CHECK_IN_OUTCOME_BOOKING_NOT_CONFIRMED = 'booking_not_confirmed';

const BOOKING_REFERENCE_CODE_PATTERN = /^[A-Z0-9]{4,12}$/;
const ATTENDANCE_REPORT_RECENT_CHECK_IN_LIMIT = 20;

export function normalizeScannedBookingReferenceCode(rawBookingReferenceCode) {
  const normalizedBookingReferenceCode = String(rawBookingReferenceCode ?? '')
    .trim()
    .toUpperCase()
    .replace(/^EVT-/, '');

  return BOOKING_REFERENCE_CODE_PATTERN.test(normalizedBookingReferenceCode)
    ? normalizedBookingReferenceCode
    : null;
}

// The first scan owns the attendance time. The UPDATE is the concurrency gate:
// a second host scanning at the same moment updates zero rows and only reads
// the timestamp the first scan stored.
export async function recordBookingCheckInByScannedReference(rawBookingReferenceCode) {
  const bookingReferenceCode = normalizeScannedBookingReferenceCode(
    rawBookingReferenceCode
  );

  if (!bookingReferenceCode) {
    return { outcome: CHECK_IN_OUTCOME_BOOKING_NOT_FOUND };
  }

  const bookingRecord = await fetchBookingRecordByReferenceCode(bookingReferenceCode);
  if (!bookingRecord) {
    return { outcome: CHECK_IN_OUTCOME_BOOKING_NOT_FOUND };
  }

  const paymentRecord = await fetchPaymentRecordByBookingId(bookingRecord.id);
  const bookingCanCheckIn = canAttendeeAccessTicketForBooking({
    bookingStatus: bookingRecord.status,
    paymentStatus: paymentRecord?.status ?? null,
  });

  if (!bookingCanCheckIn) {
    return { outcome: CHECK_IN_OUTCOME_BOOKING_NOT_CONFIRMED, booking: bookingRecord };
  }

  const checkInResult = await pool.query(
    `UPDATE bookings
        SET checked_in_at = now(), updated_at = now()
      WHERE id = $1 AND checked_in_at IS NULL
      RETURNING checked_in_at`,
    [bookingRecord.id]
  );

  if (checkInResult.rowCount === 0) {
    const storedCheckIn = await pool.query(
      'SELECT checked_in_at FROM bookings WHERE id = $1',
      [bookingRecord.id]
    );
    return {
      outcome: CHECK_IN_OUTCOME_ALREADY_CHECKED_IN,
      booking: bookingRecord,
      checkedInAt: storedCheckIn.rows[0]?.checked_in_at ?? null,
    };
  }

  return {
    outcome: CHECK_IN_OUTCOME_CHECKED_IN,
    booking: bookingRecord,
    checkedInAt: checkInResult.rows[0].checked_in_at,
  };
}

export async function fetchEventAttendanceReport() {
  const countsResult = await pool.query(
    `SELECT COUNT(*)::int AS confirmed_count,
            COUNT(*) FILTER (WHERE checked_in_at IS NOT NULL)::int AS checked_in_count
       FROM bookings
      WHERE status = 'confirmed'`
  );

  const recentCheckInsResult = await pool.query(
    `SELECT ref, full_name, phone_number, checked_in_at
       FROM bookings
      WHERE checked_in_at IS NOT NULL
      ORDER BY checked_in_at DESC
      LIMIT $1`,
    [ATTENDANCE_REPORT_RECENT_CHECK_IN_LIMIT]
  );

  return {
    confirmedCount: countsResult.rows[0].confirmed_count,
    checkedInCount: countsResult.rows[0].checked_in_count,
    recentCheckIns: recentCheckInsResult.rows,
  };
}

export async function fetchCheckedInAttendeeRecordsForExport() {
  const result = await pool.query(
    `SELECT ref, full_name, email, phone_number, checked_in_at
       FROM bookings
      WHERE checked_in_at IS NOT NULL
      ORDER BY checked_in_at ASC`
  );
  return result.rows;
}
