import express from 'express';
import adminController from '../controller/adminController.js';
import eventCheckInController from '../controller/eventCheckInController.js';
import adminConfigController from '../controller/adminConfigController.js';
import hostAccessCodeController from '../controller/hostAccessCodeController.js';
import adminPaymentReviewController from '../controller/adminPaymentReviewController.js';
import adminReminderController from '../controller/adminReminderController.js';
import adminTransactionController from '../controller/adminTransactionController.js';
import eventSessionAdminController from '../controller/eventSessionAdminController.js';
import offlinePaymentController from '../controller/offlinePaymentController.js';
import referrerController from '../controller/referrerController.js';
import requireAdminAccess from '../middleware/adminAuthMiddleware.js';
import { createGeneralRequestRateLimiter } from '../middleware/rateLimiter.js';
import { validatePositiveIntegerRouteParam } from '../middleware/requestValidators.js';

const router = express.Router();

router.use(createGeneralRequestRateLimiter());
router.use(requireAdminAccess);

router.get('/report', adminController.fetchAdminSummaryReport);

router.post(
  '/reminders/send',
  adminReminderController.sendManualAttendeeReminderBatchEndpoint
);

// Starting the next event archives every attendee row of the current event and
// clears the live booking tables. Declared before /event-sessions/:id so the
// literal "reset" segment is not parsed as an event session id.
router.post('/event-sessions/reset', eventSessionAdminController.resetCurrentEventEndpoint);

router.get(
  '/event-sessions',
  eventSessionAdminController.fetchEventSessionSummariesEndpoint
);

router.get(
  '/event-sessions/:id/bookings.csv',
  validatePositiveIntegerRouteParam('id'),
  eventSessionAdminController.exportArchivedEventSessionBookingsAsCsvEndpoint
);

router.get('/configuration', adminConfigController.fetchAdminEventConfigurationEndpoint);

router.put('/configuration', adminConfigController.updateAdminEventConfigurationEndpoint);

router.get('/transactions', adminTransactionController.fetchTransactionTrackingEndpoint);

router.get(
  '/payment-review-flags',
  adminPaymentReviewController.fetchPaymentReviewFlagsEndpoint
);

router.post(
  '/payment-review-flags/:id/resolve',
  validatePositiveIntegerRouteParam('id'),
  adminPaymentReviewController.resolvePaymentReviewFlagEndpoint
);

router.get('/referrals', referrerController.fetchReferralTrackingSummary);

router.get(
  '/referrals/export.csv',
  referrerController.exportReferralSummaryAsCsvEndpoint
);

router.post('/referrals', referrerController.createReferrerInviteRecordEndpoint);

router.get(
  '/referrals/:referrerCode/clients',
  referrerController.fetchReferredClientsEndpoint
);

router.get(
  '/referrals/:referrerCode/export.csv',
  referrerController.exportReferredClientsAsCsvEndpoint
);

router.get('/bookings', adminController.fetchAdminBookingListEndpoint);

router.post('/checkin', eventCheckInController.recordBookingCheckInEndpoint);

router.get('/checkin/summary', eventCheckInController.fetchAttendanceReportEndpoint);

router.get('/checkin/export.csv', eventCheckInController.exportAttendanceCsvEndpoint);

// The shared code hosts use at /host. The response only reports whether a code
// exists and when it was last rotated; the code itself is never read back.
router.get(
  '/host-access-code',
  hostAccessCodeController.fetchHostAccessCodeStatusEndpoint
);

router.put('/host-access-code', hostAccessCodeController.updateHostAccessCodeEndpoint);

// Explicitly a POST: the sync writes to the Sheet and must never be triggered
// by a prefetched link or a browser reload.
router.post(
  '/google-sheet/sync-bookings',
  adminController.syncAdminBookingsToGoogleSheetEndpoint
);

// Declared before /bookings/:id so the literal "export.csv" segment is not
// parsed as a numeric booking id.
router.get(
  '/bookings/export.csv',
  adminController.exportAdminBookingListAsCsvEndpoint
);

router.post('/bookings', adminController.createAdminBookingEndpoint);

router.get(
  '/bookings/:id',
  validatePositiveIntegerRouteParam('id'),
  adminController.fetchAdminBookingDetailEndpoint
);

router.put(
  '/bookings/:id',
  validatePositiveIntegerRouteParam('id'),
  adminController.updateAdminBookingEndpoint
);

router.post(
  '/bookings/:id/confirm',
  validatePositiveIntegerRouteParam('id'),
  adminController.confirmAdminBookingEndpoint
);

router.get(
  '/bookings/:id/offline-receipt',
  validatePositiveIntegerRouteParam('id'),
  offlinePaymentController.downloadOfflinePaymentReceiptForAdminEndpoint
);

router.post(
  '/bookings/:id/offline-receipt/reject',
  validatePositiveIntegerRouteParam('id'),
  offlinePaymentController.rejectOfflinePaymentReceiptForAdminEndpoint
);

export default router;