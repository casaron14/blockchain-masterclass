import { fetchEffectiveEventConfiguration } from './eventConfigAdminService.js';

// The effective configuration is snapshotted onto the booking when it is
// created. A ticket generated later (download, resend, retry job) must describe
// the event that was sold, not whatever the admin has since configured.
export async function buildCurrentEventConfigurationSnapshotForNewBooking() {
  return fetchEffectiveEventConfiguration();
}

export async function resolveEventConfigurationForBookingRecord(bookingRecord) {
  if (bookingRecord?.event_configuration_snapshot) {
    return bookingRecord.event_configuration_snapshot;
  }

  // Bookings created before the snapshot column existed have no stored
  // configuration. Their original venue/date is not recoverable, so they fall
  // back to the live configuration.
  return fetchEffectiveEventConfiguration();
}
