import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import { ethers } from 'ethers';

import pool from '../config/db.js';
import bookingController from '../controller/bookingController.js';
import paymentController from '../controller/paymentController.js';
import offlinePaymentController from '../controller/offlinePaymentController.js';

import {
  createBookingGroupWithActiveSeatHolds,
  fetchBookingGroupRecordsByBookingId,
  confirmBookingSeatWithinCapacity,
  expireAllExpiredSeatHolds,
  reactivateExpiredBookingSeatHold,
  updateBookingStatus,
  InvalidBookingTicketCountError,
  SoldOutError,
} from '../services/bookingService.js';

import {
  createPendingPaymentRecordForBooking,
  fetchPaymentRecordByBookingId,
} from '../services/paymentService.js';

import {
  performBookingReferenceLookup,
  performBookingLookupBySearchValue,
} from '../services/bookingLookupService.js';

import {
  confirmAdminBookingRecord,
  fetchAdminBookingList,
} from '../services/adminBookingService.js';

import { resolveOfflinePaymentReceiptAbsoluteFilePath } from '../services/offlinePaymentReceiptService.js';

import {
  createOrderWithDepositAddressForBooking,
  fetchDepositAddressRecordsForOrderId,
} from '../services/orderService.js';

import {
  confirmUsdtOrderPaymentFromObservedDeposits,
  DEFAULT_USDT_DECIMALS,
} from '../services/usdtPaymentService.js';

import {
  TICKET_PRICE_TZS,
  TICKET_PRICE_USDT,
  SEAT_CAPACITY,
  MAX_TICKETS_PER_BOOKING,
} from '../services/eventConfigService.js';

const VALID_PNG_RECEIPT_BUFFER = Buffer.from([
  0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d,
]);

const PAYER_ADDRESS = '0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0';
const SETTLEMENT_FRONTIER = {
  latestBlockNumber: 1000,
  finalizedBlockNumber: 1000,
  settledBy: 'finalized',
};

function buildAttendee(attendeeNumber) {
  return {
    full_name: `Attendee ${attendeeNumber}`,
    email: `multi.attendee.${attendeeNumber}@example.com`,
    phone_number: `+25571234${String(5000 + attendeeNumber).padStart(4, '0')}`,
  };
}

function createMockResponse() {
  const capturedResponse = { statusCode: null, body: null };
  return {
    status(statusCode) {
      capturedResponse.statusCode = statusCode;
      return this;
    },
    json(body) {
      capturedResponse.body = body;
      return this;
    },
    capturedResponse,
  };
}

async function resetDatabaseState() {
  await pool.query('TRUNCATE bookings CASCADE');
  await pool.query(
    'UPDATE seat_capacity SET confirmed_count = 0, cap = $1 WHERE id = 1',
    [SEAT_CAPACITY]
  );
}

beforeEach(resetDatabaseState);

test('multi-ticket booking creates one held booking record per attendee with distinct references', async () => {
  const createdBookings = await createBookingGroupWithActiveSeatHolds(
    [buildAttendee(1), buildAttendee(2), buildAttendee(3)]
  );

  assert.equal(createdBookings.length, 3);
  const bookingReferenceCodes = new Set(createdBookings.map((booking) => booking.ref));
  assert.equal(bookingReferenceCodes.size, 3);
  const bookingGroupIds = new Set(
    createdBookings.map((booking) => booking.booking_group_id)
  );
  assert.equal(bookingGroupIds.size, 1);
  assert.equal(createdBookings.every((booking) => booking.status === 'pending'), true);

  const availabilityResult = await pool.query(
    'SELECT COUNT(*)::INT AS active_holds FROM bookings WHERE status = $1 AND expires_at > now()',
    ['pending']
  );
  assert.equal(availabilityResult.rows[0].active_holds, 3);
});

test('multi-ticket booking rejects ticket counts outside the configured range', async () => {
  await assert.rejects(
    () => createBookingGroupWithActiveSeatHolds([]),
    (error) => error instanceof InvalidBookingTicketCountError
  );
  await assert.rejects(
    () =>
      createBookingGroupWithActiveSeatHolds(
        Array.from({ length: MAX_TICKETS_PER_BOOKING + 1 }, (_, index) =>
          buildAttendee(index + 1)
        )
      ),
    (error) => error instanceof InvalidBookingTicketCountError
  );
});

test('multi-ticket booking refuses a group larger than the remaining seats and writes nothing', async () => {
  await pool.query('UPDATE seat_capacity SET cap = 1 WHERE id = 1');

  await assert.rejects(
    () => createBookingGroupWithActiveSeatHolds([buildAttendee(1), buildAttendee(2)]),
    (error) => error instanceof SoldOutError
  );

  const bookingCountResult = await pool.query('SELECT COUNT(*)::INT AS count FROM bookings');
  assert.equal(bookingCountResult.rows[0].count, 0);
});

test('booking controller accepts an attendees array and returns every created booking', async () => {
  const response = createMockResponse();

  await bookingController.createBookingRecord(
    {
      body: {
        attendees: [buildAttendee(1), buildAttendee(2)],
      },
    },
    response
  );

  assert.equal(response.capturedResponse.statusCode, 201);
  assert.equal(response.capturedResponse.body.bookings.length, 2);
  assert.equal(response.capturedResponse.body.booking.id, response.capturedResponse.body.bookings[0].id);
  assert.notEqual(
    response.capturedResponse.body.bookings[0].ref,
    response.capturedResponse.body.bookings[1].ref
  );
});

test('combined Lipa Namba payment multiplies the ticket price by the group size', async () => {
  const createdBookings = await createBookingGroupWithActiveSeatHolds([
    buildAttendee(1),
    buildAttendee(2),
  ]);

  const paymentRecord = await createPendingPaymentRecordForBooking(
    createdBookings[1].id,
    'lipanamba'
  );

  assert.equal(paymentRecord.booking_id, createdBookings[0].id);
  assert.equal(Number(paymentRecord.amount_expected), TICKET_PRICE_TZS * 2);
  assert.equal(
    (await fetchPaymentRecordByBookingId(createdBookings[1].id)).id,
    paymentRecord.id
  );
});

test('combined USDT payment multiplies the crypto price by the group size', async () => {
  const createdBookings = await createBookingGroupWithActiveSeatHolds([
    buildAttendee(1),
    buildAttendee(2),
    buildAttendee(3),
  ]);

  const paymentRecord = await createPendingPaymentRecordForBooking(
    createdBookings[0].id,
    'usdt_bep20'
  );

  assert.equal(
    Number(paymentRecord.amount_expected),
    Math.round(TICKET_PRICE_USDT * 3 * 100) / 100
  );
});

test('confirming, expiring, reactivating and cancelling move the whole group together', async () => {
  const createdBookings = await createBookingGroupWithActiveSeatHolds([
    buildAttendee(1),
    buildAttendee(2),
  ]);

  const confirmedBooking = await confirmBookingSeatWithinCapacity(createdBookings[1].id);
  assert.equal(confirmedBooking.id, createdBookings[1].id);

  const confirmedGroup = await fetchBookingGroupRecordsByBookingId(createdBookings[0].id);
  assert.equal(confirmedGroup.every((booking) => booking.status === 'confirmed'), true);

  const capacityResult = await pool.query(
    'SELECT confirmed_count FROM seat_capacity WHERE id = 1'
  );
  assert.equal(capacityResult.rows[0].confirmed_count, 2);

  const secondGroup = await createBookingGroupWithActiveSeatHolds([
    buildAttendee(3),
    buildAttendee(4),
  ]);
  await pool.query(
    'UPDATE bookings SET status = $1, expires_at = now() - interval \'1 minute\' WHERE booking_group_id = $2',
    ['pending', secondGroup[0].booking_group_id]
  );

  const expiredCount = await expireAllExpiredSeatHolds();
  assert.equal(expiredCount, 2);
  const expiredGroup = await fetchBookingGroupRecordsByBookingId(secondGroup[0].id);
  assert.equal(expiredGroup.every((booking) => booking.status === 'expired'), true);

  const reactivatedBooking = await reactivateExpiredBookingSeatHold(secondGroup[1].id);
  assert.equal(reactivatedBooking.status, 'pending');
  const reactivatedGroup = await fetchBookingGroupRecordsByBookingId(secondGroup[0].id);
  assert.equal(reactivatedGroup.every((booking) => booking.status === 'pending'), true);

  await updateBookingStatus(secondGroup[0].id, 'cancelled');
  const cancelledGroup = await fetchBookingGroupRecordsByBookingId(secondGroup[1].id);
  assert.equal(cancelledGroup.every((booking) => booking.status === 'cancelled'), true);
});

test('lookup finds the group payment from any member reference and shared email', async () => {
  const sharedEmailAttendee = buildAttendee(1);
  const secondAttendee = {
    ...buildAttendee(2),
    email: sharedEmailAttendee.email,
  };
  const createdBookings = await createBookingGroupWithActiveSeatHolds([
    sharedEmailAttendee,
    secondAttendee,
  ]);
  const paymentRecord = await createPendingPaymentRecordForBooking(
    createdBookings[0].id,
    'lipanamba'
  );

  const referenceLookup = await performBookingReferenceLookup(createdBookings[1].ref);
  assert.equal(referenceLookup.booking.id, createdBookings[1].id);
  assert.equal(referenceLookup.payment.id, paymentRecord.id);
  assert.equal(Number(referenceLookup.payment.amount_expected), TICKET_PRICE_TZS * 2);

  const searchLookup = await performBookingLookupBySearchValue(sharedEmailAttendee.email);
  assert.equal(searchLookup.booking.id, createdBookings[0].id);
  assert.equal(searchLookup.payment.id, paymentRecord.id);
});

test('the public payment token exposes every booking reference in the group', async () => {
  const createdBookings = await createBookingGroupWithActiveSeatHolds([
    buildAttendee(1),
    buildAttendee(2),
  ]);
  const paymentRecord = await createPendingPaymentRecordForBooking(
    createdBookings[0].id,
    'lipanamba'
  );
  const response = createMockResponse();

  await paymentController.getPaymentRecordByPublicToken(
    { params: { paymentPublicToken: paymentRecord.public_token } },
    response
  );

  assert.equal(response.capturedResponse.statusCode, 200);
  assert.equal(response.capturedResponse.body.bookings.length, 2);
  assert.deepEqual(
    response.capturedResponse.body.bookings.map((booking) => booking.ref),
    createdBookings.map((booking) => booking.ref)
  );
  assert.equal(
    Number(response.capturedResponse.body.payment.amount_expected),
    TICKET_PRICE_TZS * 2
  );
});

test('admin confirmation confirms every ticket, settles payment once and delivers each ticket', async () => {
  const createdBookings = await createBookingGroupWithActiveSeatHolds([
    buildAttendee(1),
    buildAttendee(2),
  ]);
  const paymentRecord = await createPendingPaymentRecordForBooking(
    createdBookings[0].id,
    'lipanamba'
  );
  const deliveredBookingIds = [];

  const confirmationResult = await confirmAdminBookingRecord(
    createdBookings[1].id,
    async (bookingId) => {
      deliveredBookingIds.push(Number(bookingId));
      return { delivered: true };
    }
  );

  assert.equal(confirmationResult.booking.status, 'confirmed');
  assert.equal(confirmationResult.payment.id, paymentRecord.id);
  assert.equal(confirmationResult.payment.status, 'confirmed');
  assert.deepEqual(
    deliveredBookingIds.sort((left, right) => left - right),
    createdBookings.map((booking) => Number(booking.id)).sort((left, right) => left - right)
  );

  const confirmedGroup = await fetchBookingGroupRecordsByBookingId(createdBookings[0].id);
  assert.equal(confirmedGroup.every((booking) => booking.status === 'confirmed'), true);

  const adminList = await fetchAdminBookingList({});
  assert.equal(adminList.length, 2);
  assert.equal(
    adminList.every((bookingRow) => bookingRow.payment_status === 'confirmed'),
    true
  );
});

test('admin offline receipt upload accepts any booking reference in the group', async () => {
  const createdBookings = await createBookingGroupWithActiveSeatHolds([
    buildAttendee(1),
    buildAttendee(2),
  ]);
  const paymentRecord = await createPendingPaymentRecordForBooking(
    createdBookings[0].id,
    'lipanamba'
  );
  const response = createMockResponse();

  await offlinePaymentController.uploadLipaNambaPaymentReceiptEndpoint(
    {
      params: { paymentPublicToken: paymentRecord.public_token },
      body: { booking_ref: createdBookings[1].ref },
      file: {
        buffer: VALID_PNG_RECEIPT_BUFFER,
        originalname: 'group-receipt.png',
        mimetype: 'image/png',
      },
    },
    response
  );

  try {
    assert.equal(response.capturedResponse.statusCode, 201);
    assert.equal(response.capturedResponse.body.offlineReceipt.status, 'submitted');
  } finally {
    const offlineReceipt = response.capturedResponse.body.offlineReceipt;
    if (offlineReceipt) {
      await fs
        .unlink(resolveOfflinePaymentReceiptAbsoluteFilePath(offlineReceipt))
        .catch(() => {});
    }
  }
});

test('USDT confirmation delivers a ticket to every group member and keeps the receipt on the primary booking', async () => {
  const createdBookings = await createBookingGroupWithActiveSeatHolds([
    buildAttendee(1),
    buildAttendee(2),
  ]);
  const paymentRecord = await createPendingPaymentRecordForBooking(
    createdBookings[0].id,
    'usdt_bep20'
  );
  const createdOrder = await createOrderWithDepositAddressForBooking(
    createdBookings[0].id,
    undefined,
    paymentRecord.amount_expected
  );
  const depositAddressRecords = await fetchDepositAddressRecordsForOrderId(createdOrder.id);
  const activeDepositAddress = depositAddressRecords.find((record) => record.is_active);
  const combinedAmountUsdt = Number(paymentRecord.amount_expected);
  const depositInsertResult = await pool.query(
    `INSERT INTO deposits_observed
       (address, tx_hash, from_address, amount, amount_wei, block_number, block_hash, order_id, confirmations)
     VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 1)
     RETURNING id`,
    [
      activeDepositAddress.address,
      '0xmultiticketcombinedpayment',
      PAYER_ADDRESS,
      combinedAmountUsdt,
      ethers.parseUnits(String(combinedAmountUsdt), DEFAULT_USDT_DECIMALS).toString(),
      990,
      '0xblock990',
      createdOrder.id,
    ]
  );
  const observedDeposits = [
    {
      id: Number(depositInsertResult.rows[0].id),
      order_id: createdOrder.id,
      amount: combinedAmountUsdt,
      amount_usdt: String(combinedAmountUsdt),
      amount_wei: ethers.parseUnits(
        String(combinedAmountUsdt),
        DEFAULT_USDT_DECIMALS
      ).toString(),
      block_number: 990,
      block_hash: '0xblock990',
      tx_hash: '0xmultiticketcombinedpayment',
      from_address: PAYER_ADDRESS,
      address: activeDepositAddress.address,
      is_finalized: false,
    },
  ];
  const ticketDeliveryCalls = [];

  const confirmationResult = await confirmUsdtOrderPaymentFromObservedDeposits({
    orderId: createdOrder.id,
    bookingId: createdBookings[0].id,
    paymentId: paymentRecord.id,
    depositAddress: activeDepositAddress.address,
    observedDeposits,
    settlementFrontier: SETTLEMENT_FRONTIER,
    chainId: 97,
    deliverTicket: async (bookingId, _sendTicketEmail, deliveryOptions = {}) => {
      ticketDeliveryCalls.push({ bookingId: Number(bookingId), deliveryOptions });
      return { delivered: true, receipt: { delivered: true } };
    },
    deliverReceiptEmail: async () => ({ delivered: true }),
  });

  assert.equal(confirmationResult.confirmed, true);
  assert.equal(confirmationResult.seatConfirmed, true);
  assert.deepEqual(
    ticketDeliveryCalls.map((deliveryCall) => deliveryCall.bookingId).sort((left, right) => left - right),
    createdBookings.map((booking) => Number(booking.id)).sort((left, right) => left - right)
  );
  const primaryDeliveryCall = ticketDeliveryCalls.find(
    (deliveryCall) => deliveryCall.bookingId === Number(createdBookings[0].id)
  );
  const secondaryDeliveryCall = ticketDeliveryCalls.find(
    (deliveryCall) => deliveryCall.bookingId === Number(createdBookings[1].id)
  );
  assert.ok(primaryDeliveryCall.deliveryOptions.receiptRecord);
  assert.equal(secondaryDeliveryCall.deliveryOptions.receiptRecord, undefined);

  const confirmedGroup = await fetchBookingGroupRecordsByBookingId(createdBookings[0].id);
  assert.equal(confirmedGroup.every((booking) => booking.status === 'confirmed'), true);
  const capacityResult = await pool.query(
    'SELECT confirmed_count FROM seat_capacity WHERE id = 1'
  );
  assert.equal(capacityResult.rows[0].confirmed_count, 2);
});
