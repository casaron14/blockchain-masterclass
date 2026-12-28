import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  buildSanitizedAttendeePayload,
  buildSanitizedAttendeesPayload,
  normalizeFullNameForBooking,
  sanitizeAttendeeFieldValue,
  sanitizeAttendeeFieldValueDuringInput,
  validateAttendeeDetailsFields,
  validateBookingFormInput,
  validateBookingGroupFormInput,
  validateSingleBookingFormField,
} from '../lib/attendeeFormValidation.js';
import { resolveExpectedPaymentAmountForBookingGroup } from '../lib/paymentAmountDisplay.js';

function createTestTranslateMessage() {
  return (translationKey, translationParams) => {
    if (translationParams && translationParams.field) {
      return `${translationKey}:${translationParams.field}`;
    }
    return translationKey;
  };
}

test('sanitizes the full name by stripping control characters and html markup', () => {
  assert.equal(
    sanitizeAttendeeFieldValue('full_name', '  Anna<br>\n <script>Mwangi  '),
    'Anna Mwangi'
  );
});

test('preserves the space between names while the attendee types', () => {
  const attendeeTypedFullName = ['John', ' ', 'Doe'].reduce(
    (typedSoFar, typedCharacter) =>
      sanitizeAttendeeFieldValueDuringInput(
        'full_name',
        `${typedSoFar}${typedCharacter}`
      ),
    ''
  );

  assert.equal(attendeeTypedFullName, 'John Doe');
  assert.equal(
    sanitizeAttendeeFieldValueDuringInput('full_name', 'John '),
    'John '
  );
});

test('normalizes the full name only after the attendee finishes typing', () => {
  assert.equal(normalizeFullNameForBooking('  John   Doe  '), 'John Doe');
  assert.equal(normalizeFullNameForBooking('John '), 'John');
});

test('sanitizes the email by removing whitespace and lowercasing it', () => {
  assert.equal(
    sanitizeAttendeeFieldValue('email', '  ANNA@EXAMPLE.COM  '),
    'anna@example.com'
  );
});

test('sanitizes the phone number by stripping formatting and keeping a single leading plus', () => {
  assert.equal(sanitizeAttendeeFieldValue('phone_number', '+255 712 345 678'), '+255712345678');
  assert.equal(sanitizeAttendeeFieldValue('phone_number', '(255) 712-345-678'), '255712345678');
  assert.equal(sanitizeAttendeeFieldValue('phone_number', '++255712345678'), '+255712345678');
});

test('buildSanitizedAttendeePayload returns sanitized trimmed attendee details', () => {
  const sanitizedPayload = buildSanitizedAttendeePayload({
    full_name: '  Anna <b>Mwangi</b>  ',
    email: '  ANNA@EXAMPLE.COM  ',
    phone_number: '+255 712 345 678',
  });
  assert.deepEqual(sanitizedPayload, {
    full_name: 'Anna Mwangi',
    email: 'anna@example.com',
    phone_number: '+255712345678',
  });
});

test('validateBookingFormInput accepts valid attendee details', () => {
  const translateMessage = createTestTranslateMessage();
  const validationErrors = validateBookingFormInput(
    {
      full_name: 'Anna Mwangi',
      email: 'anna@example.com',
      phone_number: '+255712345678',
    },
    'azampesa',
    translateMessage
  );
  assert.deepEqual(validationErrors, {});
});

test('validateBookingFormInput flags every required field when empty', () => {
  const translateMessage = createTestTranslateMessage();
  const validationErrors = validateBookingFormInput(
    {
      full_name: '',
      email: '',
      phone_number: '',
    },
    null,
    translateMessage
  );
  assert.equal(validationErrors.full_name.includes('booking.errors.required'), true);
  assert.equal(validationErrors.email.includes('booking.errors.required'), true);
  assert.equal(validationErrors.phone_number.includes('booking.errors.required'), true);
  assert.equal(
    validationErrors.payment_method.includes('booking.errors.required'),
    true
  );
});

test('validateBookingFormInput rejects malformed email and phone formats', () => {
  const translateMessage = createTestTranslateMessage();
  const validationErrors = validateBookingFormInput(
    {
      full_name: 'Anna Mwangi',
      email: 'not-an-email',
      phone_number: 'abc123',
    },
    'azampesa',
    translateMessage
  );
  assert.equal(validationErrors.email, 'booking.errors.invalidEmail');
  assert.equal(validationErrors.phone_number, 'booking.errors.invalidPhone');
});

test('validateBookingFormInput rejects a full name that is too short or too long', () => {
  const translateMessage = createTestTranslateMessage();

  const tooShortErrors = validateSingleBookingFormField('full_name', 'A', translateMessage);
  assert.equal(tooShortErrors.full_name, 'booking.errors.nameTooShort');

  const tooLongName = 'A'.repeat(121);
  const tooLongErrors = validateSingleBookingFormField(
    'full_name',
    tooLongName,
    translateMessage
  );
  assert.equal(tooLongErrors.full_name, 'booking.errors.nameTooLong');
});

test('buildSanitizedAttendeesPayload sanitizes every ticket attendee', () => {
  const sanitizedAttendees = buildSanitizedAttendeesPayload([
    {
      full_name: '  Anna <b>Mwangi</b>  ',
      email: '  ANNA@EXAMPLE.COM  ',
      phone_number: '++255 712 345 678',
    },
    {
      full_name: '  John   Doe  ',
      email: 'JOHN@EXAMPLE.COM',
      phone_number: '+255 700 000 000',
    },
  ]);

  assert.deepEqual(sanitizedAttendees, [
    {
      full_name: 'Anna Mwangi',
      email: 'anna@example.com',
      phone_number: '+255712345678',
    },
    {
      full_name: 'John Doe',
      email: 'john@example.com',
      phone_number: '+255700000000',
    },
  ]);
});

test('validateBookingGroupFormInput reports errors per attendee ticket', () => {
  const translateMessage = createTestTranslateMessage();
  const validationErrors = validateBookingGroupFormInput(
    [
      {
        full_name: 'Anna Mwangi',
        email: 'anna@example.com',
        phone_number: '+255712345678',
      },
      {
        full_name: '',
        email: 'not-an-email',
        phone_number: '+255712345678',
      },
    ],
    'lipanamba',
    translateMessage
  );

  assert.equal(validationErrors.payment_method, undefined);
  assert.equal(validationErrors.attendees.length, 2);
  assert.deepEqual(validationErrors.attendees[0], {});
  assert.equal(validationErrors.attendees[1].full_name.includes('booking.errors.required'), true);
  assert.equal(validationErrors.attendees[1].email, 'booking.errors.invalidEmail');
  assert.equal(validationErrors.attendees[1].phone_number, undefined);
});

test('validateBookingGroupFormInput accepts a valid multi-ticket booking', () => {
  const translateMessage = createTestTranslateMessage();
  const validationErrors = validateBookingGroupFormInput(
    [
      {
        full_name: 'Anna Mwangi',
        email: 'anna@example.com',
        phone_number: '+255712345678',
      },
      {
        full_name: 'John Doe',
        email: 'john@example.com',
        phone_number: '+255700000000',
      },
    ],
    'lipanamba',
    translateMessage
  );

  assert.deepEqual(validationErrors, {});
  assert.deepEqual(
    validateAttendeeDetailsFields(
      {
        full_name: 'John Doe',
        email: 'john@example.com',
        phone_number: '+255700000000',
      },
      translateMessage
    ),
    {}
  );
});

test('validateBookingGroupFormInput still requires a payment method', () => {
  const translateMessage = createTestTranslateMessage();
  const validationErrors = validateBookingGroupFormInput(
    [
      {
        full_name: 'Anna Mwangi',
        email: 'anna@example.com',
        phone_number: '+255712345678',
      },
    ],
    null,
    translateMessage
  );

  assert.equal(validationErrors.payment_method.includes('booking.errors.required'), true);
});

test('resolveExpectedPaymentAmountForBookingGroup uses the stored combined payment amount', () => {
  assert.equal(
    resolveExpectedPaymentAmountForBookingGroup({ amount_expected: '20000' }, 2, 10000),
    20000
  );
  assert.equal(
    resolveExpectedPaymentAmountForBookingGroup({ amount_expected: '7.6' }, 2, 3.8),
    7.6
  );
});

test('resolveExpectedPaymentAmountForBookingGroup falls back to per-ticket price times tickets', () => {
  assert.equal(
    resolveExpectedPaymentAmountForBookingGroup({ amount_expected: null }, 3, 10000),
    30000
  );
  assert.equal(resolveExpectedPaymentAmountForBookingGroup(null, 0, 10000), 10000);
});