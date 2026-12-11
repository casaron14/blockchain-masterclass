import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import pool from '../config/db.js';

import {
  DuplicateEventSessionLabelError,
  InvalidEventResetRequestError,
  UnsettledMoneyBlocksEventResetError,
  fetchArchivedBookingsForEventSession,
  fetchArchivedEventSessionSummaries,
  normalizeEventSessionLabel,
  resetCurrentEventAndArchiveBookings,
} from '../services/eventSessionArchiveService.js';

import { createBookingRecordWithActiveSeatHold } from '../services/bookingService.js';

async function resetDatabaseState() {
  await pool.query('TRUNCATE bookings CASCADE');
  await pool.query('TRUNCATE treasury_ledger, sweeps CASCADE');
  await pool.query('TRUNCATE archive.event_sessions CASCADE');
  await pool.query('TRUNCATE referrers CASCADE');
  await pool.query('UPDATE seat_capacity SET confirmed_count = 0, cap = 150 WHERE id = 1');
}

async function createConfirmedBookingWithPaymentAndLedger() {
  const bookingRecord = await createBookingRecordWithActiveSeatHold({
    full_name: 'Archived Attendee',
    email: 'archived-attendee@example.com',
    phone_number: '+255712340001',
  });

  await pool.query(
    `INSERT INTO payments (booking_id, payment_method, amount_expected, status, confirmed_at)
     VALUES ($1, 'usdt_bep20', 12, 'confirmed', now())`,
    [bookingRecord.id]
  );

  const orderResult = await pool.query(
    `INSERT INTO orders (booking_id, amount_usdt, status)
     VALUES ($1, 12, 'swept')
     RETURNING id`,
    [bookingRecord.id]
  );
  const orderId = orderResult.rows[0].id;

  await pool.query(
    `INSERT INTO deposit_addresses (order_id, derivation_index, address)
     VALUES ($1, $2, $3)`,
    [orderId, Math.floor(Math.random() * 1000000000), `0xarchived${Date.now()}`]
  );

  await pool.query(
    `INSERT INTO deposits_observed
       (address, tx_hash, amount, block_number, order_id, is_finalized)
     VALUES ($1, $2, 12, 100, $3, true)`,
    [`0xarchiveddeposit${Date.now()}`, `0xarchivedtx${Date.now()}`, orderId]
  );

  const sweepResult = await pool.query(
    `INSERT INTO sweeps (address, order_id, tx_hash, amount, status)
     VALUES ($1, $2, $3, 12, 'swept')
     RETURNING id`,
    [`0xarchivedsweep${Date.now()}`, orderId, `0xarchivedsweeptx${Date.now()}`]
  );
  const sweepId = sweepResult.rows[0].id;

  await pool.query(
    `INSERT INTO treasury_ledger (order_id, sweep_id, tx_hash, amount)
     VALUES ($1, $2, $3, 12)`,
    [orderId, sweepId, `0xarchivedledgertx${Date.now()}`]
  );

  await pool.query(
    `INSERT INTO ticket_deliveries (booking_id, status, sent_at)
     VALUES ($1, 'sent', now())`,
    [bookingRecord.id]
  );

  await pool.query(
    `UPDATE bookings SET status = 'confirmed', expires_at = now() + INTERVAL '1 hour'
      WHERE id = $1`,
    [bookingRecord.id]
  );

  return { bookingRecord, orderId, sweepId };
}

beforeEach(resetDatabaseState);

test('normalizeEventSessionLabel trims and rejects unusable labels', () => {
  assert.equal(normalizeEventSessionLabel('  December Event  '), 'December Event');
  assert.throws(() => normalizeEventSessionLabel('   '), InvalidEventResetRequestError);
  assert.throws(() => normalizeEventSessionLabel('bad\nlabel'), InvalidEventResetRequestError);
  assert.throws(
    () => normalizeEventSessionLabel('x'.repeat(121)),
    InvalidEventResetRequestError
  );
});

test('reset refuses when the typed confirmation does not match the label', async () => {
  await assert.rejects(
    resetCurrentEventAndArchiveBookings({
      sessionLabel: 'December Event',
      confirmationText: 'december event',
    }),
    InvalidEventResetRequestError
  );

  const bookingCountResult = await pool.query('SELECT COUNT(*)::int AS count FROM bookings');
  assert.ok(bookingCountResult, 'database stays reachable');
});

test('reset archives every attendee row, clears live tables and keeps the treasury ledger', async () => {
  const { bookingRecord, orderId } = await createConfirmedBookingWithPaymentAndLedger();

  const resetResult = await resetCurrentEventAndArchiveBookings({
    sessionLabel: 'December Event',
    confirmationText: 'December Event',
  });

  assert.equal(resetResult.archivedSession.bookingCount, 1);
  assert.equal(resetResult.archivedSession.paymentCount, 1);
  assert.equal(resetResult.deletedBookingCount, 1);

  const liveBookingCount = await pool.query('SELECT COUNT(*)::int AS count FROM bookings');
  const livePaymentCount = await pool.query('SELECT COUNT(*)::int AS count FROM payments');
  const liveOrderCount = await pool.query('SELECT COUNT(*)::int AS count FROM orders');
  assert.equal(liveBookingCount.rows[0].count, 0);
  assert.equal(livePaymentCount.rows[0].count, 0);
  assert.equal(liveOrderCount.rows[0].count, 0);

  const seatCapacityResult = await pool.query(
    'SELECT confirmed_count FROM seat_capacity WHERE id = 1'
  );
  assert.equal(seatCapacityResult.rows[0].confirmed_count, 0);

  const archivedBookingRows = await fetchArchivedBookingsForEventSession(
    resetResult.archivedSession.id
  );
  assert.equal(archivedBookingRows.length, 1);
  assert.equal(archivedBookingRows[0].ref, bookingRecord.ref);
  assert.equal(archivedBookingRows[0].payment_status, 'confirmed');

  const survivingLedgerResult = await pool.query(
    `SELECT order_id FROM treasury_ledger WHERE order_id IS NOT NULL`
  );
  assert.equal(survivingLedgerResult.rowCount, 0);

  const keptLedgerCount = await pool.query('SELECT COUNT(*)::int AS count FROM treasury_ledger');
  const keptSweepCount = await pool.query('SELECT COUNT(*)::int AS count FROM sweeps');
  assert.equal(keptLedgerCount.rows[0].count, 1);
  assert.equal(keptSweepCount.rows[0].count, 1);

  const listedSessions = await fetchArchivedEventSessionSummaries();
  assert.equal(listedSessions.length, 1);
  assert.equal(listedSessions[0].sessionLabel, 'December Event');

  // The archived row keeps its own copy even though the live order is gone.
  const archivedOrderResult = await pool.query('SELECT order_id FROM archive.deposits_observed');
  assert.equal(archivedOrderResult.rows[0].order_id.toString(), orderId.toString());
});

test('reset refuses while a crypto order is still pending', async () => {
  const bookingRecord = await createBookingRecordWithActiveSeatHold({
    full_name: 'Pending Payment Attendee',
    email: 'pending-payment@example.com',
    phone_number: '+255712340002',
  });

  await pool.query(
    `INSERT INTO orders (booking_id, amount_usdt, status)
     VALUES ($1, 12, 'pending')`,
    [bookingRecord.id]
  );

  await assert.rejects(
    resetCurrentEventAndArchiveBookings({
      sessionLabel: 'Blocked Event',
      confirmationText: 'Blocked Event',
    }),
    UnsettledMoneyBlocksEventResetError
  );

  const liveBookingCount = await pool.query('SELECT COUNT(*)::int AS count FROM bookings');
  assert.equal(liveBookingCount.rows[0].count, 1);
});

test('reset refuses a session label that was already archived', async () => {
  await resetCurrentEventAndArchiveBookings({
    sessionLabel: 'Repeated Event',
    confirmationText: 'Repeated Event',
  });

  await assert.rejects(
    resetCurrentEventAndArchiveBookings({
      sessionLabel: 'Repeated Event',
      confirmationText: 'Repeated Event',
    }),
    DuplicateEventSessionLabelError
  );
});
