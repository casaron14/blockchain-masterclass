import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import pool from '../config/db.js';

import {
  CHECK_IN_OUTCOME_ALREADY_CHECKED_IN,
  CHECK_IN_OUTCOME_BOOKING_NOT_CONFIRMED,
  CHECK_IN_OUTCOME_BOOKING_NOT_FOUND,
  CHECK_IN_OUTCOME_CHECKED_IN,
  fetchEventAttendanceReport,
  normalizeScannedBookingReferenceCode,
  recordBookingCheckInByScannedReference,
} from '../services/eventCheckInService.js';

import { buildAttendanceCsvDocument } from '../services/adminCsvExportService.js';

import {
  createBookingRecordWithActiveSeatHold,
  confirmBookingSeatWithinCapacity,
  fetchBookingRecordById,
} from '../services/bookingService.js';

async function resetDatabaseState() {
  await pool.query('TRUNCATE bookings CASCADE');
  await pool.query('DELETE FROM event_config_overrides');
  await pool.query('UPDATE seat_capacity SET confirmed_count = 0 WHERE id = 1');
}

beforeEach(resetDatabaseState);

async function createConfirmedBooking(attendeeDetails = {}) {
  const bookingRecord = await createBookingRecordWithActiveSeatHold({
    full_name: 'Check In User',
    email: 'checkin@example.com',
    phone_number: '+255712345699',
    ...attendeeDetails,
  });
  return confirmBookingSeatWithinCapacity(bookingRecord.id);
}

test('normalizeScannedBookingReferenceCode accepts raw, EVT- and URL-shaped values', () => {
  assert.equal(normalizeScannedBookingReferenceCode('abc234'), 'ABC234');
  assert.equal(normalizeScannedBookingReferenceCode('EVT-ABC234'), 'ABC234');
  assert.equal(
    normalizeScannedBookingReferenceCode(
      'https://masterclass.dienacademy.com/admin/checkin?ref=ABC234'
    ),
    null
  );
  assert.equal(normalizeScannedBookingReferenceCode('not a ticket'), null);
});

test('the first scan records attendance and returns the attendee', async () => {
  const confirmedBooking = await createConfirmedBooking();

  const checkInResult = await recordBookingCheckInByScannedReference(
    `EVT-${confirmedBooking.ref}`
  );

  assert.equal(checkInResult.outcome, CHECK_IN_OUTCOME_CHECKED_IN);
  assert.equal(checkInResult.booking.ref, confirmedBooking.ref);
  assert.ok(checkInResult.checkedInAt);

  const refreshedBooking = await fetchBookingRecordById(confirmedBooking.id);
  assert.ok(refreshedBooking.checked_in_at);
});

test('a second scan reports already checked in and keeps the first timestamp', async () => {
  const confirmedBooking = await createConfirmedBooking();

  const firstScan = await recordBookingCheckInByScannedReference(confirmedBooking.ref);
  const secondScan = await recordBookingCheckInByScannedReference(confirmedBooking.ref);

  assert.equal(firstScan.outcome, CHECK_IN_OUTCOME_CHECKED_IN);
  assert.equal(secondScan.outcome, CHECK_IN_OUTCOME_ALREADY_CHECKED_IN);
  assert.deepEqual(secondScan.checkedInAt, firstScan.checkedInAt);
});

test('two simultaneous scans let exactly one host record the check-in', async () => {
  const confirmedBooking = await createConfirmedBooking();

  const [firstScan, secondScan] = await Promise.all([
    recordBookingCheckInByScannedReference(confirmedBooking.ref),
    recordBookingCheckInByScannedReference(confirmedBooking.ref),
  ]);

  const outcomes = [firstScan.outcome, secondScan.outcome].sort();
  assert.deepEqual(outcomes, [
    CHECK_IN_OUTCOME_ALREADY_CHECKED_IN,
    CHECK_IN_OUTCOME_CHECKED_IN,
  ]);
});

test('an unknown reference is reported as not found', async () => {
  const checkInResult = await recordBookingCheckInByScannedReference('ZZZZZZ');

  assert.equal(checkInResult.outcome, CHECK_IN_OUTCOME_BOOKING_NOT_FOUND);
});

test('an unconfirmed booking cannot check in', async () => {
  const pendingBooking = await createBookingRecordWithActiveSeatHold({
    full_name: 'Pending Check In User',
    email: 'pending-checkin@example.com',
    phone_number: '+255712345690',
  });

  const checkInResult = await recordBookingCheckInByScannedReference(pendingBooking.ref);

  assert.equal(checkInResult.outcome, CHECK_IN_OUTCOME_BOOKING_NOT_CONFIRMED);

  const refreshedBooking = await fetchBookingRecordById(pendingBooking.id);
  assert.equal(refreshedBooking.checked_in_at, null);
});

test('the attendance report counts confirmed and checked-in attendees', async () => {
  const firstConfirmedBooking = await createConfirmedBooking();
  const secondConfirmedBooking = await createConfirmedBooking({
    full_name: 'Second Check In User',
    email: 'second-checkin@example.com',
    phone_number: '+255712345691',
  });
  await recordBookingCheckInByScannedReference(firstConfirmedBooking.ref);

  const attendanceReport = await fetchEventAttendanceReport();

  assert.equal(attendanceReport.confirmedCount, 2);
  assert.equal(attendanceReport.checkedInCount, 1);
  assert.equal(attendanceReport.recentCheckIns.length, 1);
  assert.equal(attendanceReport.recentCheckIns[0].ref, firstConfirmedBooking.ref);
  assert.notEqual(attendanceReport.recentCheckIns[0].ref, secondConfirmedBooking.ref);
});

test('the attendance CSV marks escaped records and lists the check-in time', async () => {
  const confirmedBooking = await createConfirmedBooking({
    full_name: '=HYPERLINK("https://evil.example")',
    email: 'csv-checkin@example.com',
    phone_number: '+255712345692',
  });
  await recordBookingCheckInByScannedReference(confirmedBooking.ref);

  const attendanceCsv = buildAttendanceCsvDocument([
    {
      ref: confirmedBooking.ref,
      full_name: '=HYPERLINK("https://evil.example")',
      email: 'csv-checkin@example.com',
      phone_number: '+255712345692',
      checked_in_at: new Date('2026-12-15T09:00:00.000Z'),
    },
  ]);

  assert.ok(attendanceCsv.includes('Booking reference'));
  assert.ok(attendanceCsv.includes('Checked in at'));
  assert.ok(attendanceCsv.includes("'=HYPERLINK"));
  assert.ok(attendanceCsv.includes('2026-12-15T09:00:00.000Z'));
});
