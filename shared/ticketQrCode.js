// The QR code on every ticket is the booking reference the host scans from the
// admin check-in page. It is deliberately not a public URL: check-in only works
// while an admin session is signed in, so a leaked QR cannot mark attendance.
export function buildTicketCheckInQrCodePayload(bookingRecord) {
  const bookingReferenceCode = String(bookingRecord?.ref ?? '')
    .trim()
    .toUpperCase();

  return `EVT-${bookingReferenceCode}`;
}
