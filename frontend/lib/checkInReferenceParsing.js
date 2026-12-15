const BOOKING_REFERENCE_CODE_PATTERN = /^[A-Z0-9]{4,12}$/;

// The ticket QR carries the booking reference. A stale QR printed before the
// check-in change may still contain a URL, and a host may also paste either the
// raw code or the "EVT-" form, so all three shapes resolve to one reference.
export function extractBookingReferenceFromScannedTicketValue(rawScannedValue) {
  const trimmedScannedValue = String(rawScannedValue ?? '').trim();
  if (!trimmedScannedValue) {
    return null;
  }

  let referenceCandidate = trimmedScannedValue;

  try {
    const scannedUrl = new URL(trimmedScannedValue);
    referenceCandidate = scannedUrl.searchParams.get('ref') ?? trimmedScannedValue;
  } catch (scannedValueIsNotUrlError) {
    // Not a URL: use the scanned text as-is.
  }

  const normalizedReferenceCode = referenceCandidate
    .trim()
    .toUpperCase()
    .replace(/^EVT-/, '');

  return BOOKING_REFERENCE_CODE_PATTERN.test(normalizedReferenceCode)
    ? normalizedReferenceCode
    : null;
}
