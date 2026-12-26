// The payment record stores the exact total charged for the whole booking
// group, so the attendee-facing prompt must use it instead of re-deriving the
// price from the current event configuration.
export function resolveExpectedPaymentAmountForBookingGroup(
  paymentRecord,
  bookingCount,
  fallbackPerTicketAmount
) {
  const storedAmount = Number(paymentRecord?.amount_expected);
  if (Number.isFinite(storedAmount) && storedAmount > 0) {
    return storedAmount;
  }
  const safeBookingCount =
    Number.isFinite(bookingCount) && bookingCount > 0 ? bookingCount : 1;
  return fallbackPerTicketAmount * safeBookingCount;
}
