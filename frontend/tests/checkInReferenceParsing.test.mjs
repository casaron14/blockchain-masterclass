import test from 'node:test';
import assert from 'node:assert/strict';

import { extractBookingReferenceFromScannedTicketValue } from '../lib/checkInReferenceParsing.js';

test('a raw booking reference resolves as-is', () => {
  assert.equal(
    extractBookingReferenceFromScannedTicketValue('ABC234'),
    'ABC234'
  );
});

test('the EVT- ticket prefix is stripped and the code is uppercased', () => {
  assert.equal(
    extractBookingReferenceFromScannedTicketValue(' evt-abc234 '),
    'ABC234'
  );
});

test('a scanned check-in URL resolves to its ref parameter', () => {
  assert.equal(
    extractBookingReferenceFromScannedTicketValue(
      'https://masterclass.dienacademy.com/admin/checkin?ref=abc234'
    ),
    'ABC234'
  );
});

test('a scanned referral URL with a query string but no ref is rejected', () => {
  assert.equal(
    extractBookingReferenceFromScannedTicketValue(
      'https://link.inkryptus.com/?referral=neema'
    ),
    null
  );
});

test('empty and malformed values are rejected', () => {
  assert.equal(extractBookingReferenceFromScannedTicketValue(''), null);
  assert.equal(extractBookingReferenceFromScannedTicketValue('not a ticket'), null);
  assert.equal(extractBookingReferenceFromScannedTicketValue('ABC'), null);
});
