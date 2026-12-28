'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { createBookingRecord, createPaymentRecord } from '@/lib/api';
import {
  clearStoredBookingDraft,
  clearStoredBookingProgress,
  fetchStoredAttendeeProfile,
  fetchStoredBookingDraft,
  fetchStoredBookingRecord,
  fetchStoredPaymentPublicToken,
  storeAttendeeProfileLocally,
  storeBookingDraftLocally,
  storeBookingRecordLocally,
  storePaymentPublicTokenLocally,
} from '@/lib/bookingStorage';
import {
  clearStoredReferralSource,
  fetchStoredReferralSource,
} from '@/lib/referralStorage';
import { useLanguage } from '@/context/LanguageContext';
import { useEvent } from '@/context/EventContext';
import LoadingButton from '@/components/LoadingButton';
import TurnstileWidget, { isTurnstileEnabled } from '@/components/TurnstileWidget';
import { buildPaymentPageUrlForPaymentPublicToken } from '@/lib/siteRoutes';
import { formatLocalPrice } from '@/lib/eventFormat';
import { MAX_TICKETS_PER_BOOKING } from '@/lib/eventConfig';
import {
  buildSanitizedAttendeesPayload,
  normalizeFullNameForBooking,
  sanitizeAttendeeFieldValue,
  sanitizeAttendeeFieldValueDuringInput,
  validateBookingGroupFormInput,
  validateSingleBookingFormField,
  FULL_NAME_MAX_LENGTH,
} from '@/lib/attendeeFormValidation';

function createEmptyAttendeeDetails() {
  return {
    full_name: '',
    phone_number: '',
    email: '',
  };
}

function sanitizeStoredAttendeeDetails(attendeeRecord) {
  return {
    full_name: sanitizeAttendeeFieldValue('full_name', attendeeRecord?.full_name),
    phone_number: sanitizeAttendeeFieldValue('phone_number', attendeeRecord?.phone_number),
    email: sanitizeAttendeeFieldValue('email', attendeeRecord?.email),
  };
}

function loadStoredAttendeeDetailsList(storedRecord, maxTicketsPerBooking) {
  if (!storedRecord) {
    return [createEmptyAttendeeDetails()];
  }
  const storedAttendeeRecords = Array.isArray(storedRecord.attendees)
    ? storedRecord.attendees
    : [storedRecord];
  const sanitizedAttendees = storedAttendeeRecords
    .slice(0, maxTicketsPerBooking)
    .map(sanitizeStoredAttendeeDetails);
  return sanitizedAttendees.length > 0
    ? sanitizedAttendees
    : [createEmptyAttendeeDetails()];
}

export default function BookingForm() {
  const { t } = useLanguage();
  const { eventConfig } = useEvent();
  const {
    slug,
    phonePlaceholder,
    paymentMethods,
    comingSoonPaymentMethods,
    cryptoCurrency,
    cryptoNetwork,
    seatHoldMinutes,
    currency,
    ticketPrice,
    maxTicketsPerBooking,
  } = eventConfig;
  const resolvedMaxTicketsPerBooking =
    maxTicketsPerBooking ?? MAX_TICKETS_PER_BOOKING;
  const router = useRouter();

  const [attendeeDetailsList, setAttendeeDetailsList] = useState(() => [
    createEmptyAttendeeDetails(),
  ]);
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState(null);
  const [activeBookingId, setActiveBookingId] = useState(null);
  const [activePaymentPublicToken, setActivePaymentPublicToken] = useState(null);
  const [validationErrors, setValidationErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState(null);
  const [turnstileToken, setTurnstileToken] = useState(null);
  const [turnstileChallengeFailed, setTurnstileChallengeFailed] = useState(false);
  const turnstileWidgetRef = useRef(null);

  useEffect(() => {
    const storedBookingDraft = fetchStoredBookingDraft(slug);
    if (storedBookingDraft) {
      setAttendeeDetailsList(
        loadStoredAttendeeDetailsList(storedBookingDraft, resolvedMaxTicketsPerBooking)
      );
      setSelectedPaymentMethod(
        paymentMethods.some(
          (paymentMethodOption) => paymentMethodOption.key === storedBookingDraft.payment_method
        )
          ? storedBookingDraft.payment_method
          : null
      );
      return;
    }

    const storedAttendeeProfile = fetchStoredAttendeeProfile();
    if (storedAttendeeProfile) {
      setAttendeeDetailsList(
        loadStoredAttendeeDetailsList(storedAttendeeProfile, resolvedMaxTicketsPerBooking)
      );
    }
  }, [slug, resolvedMaxTicketsPerBooking]);

  useEffect(() => {
    const storedBooking = fetchStoredBookingRecord(slug);
    if (!storedBooking) {
      return;
    }
    const storedBookingExpiresAt = storedBooking.expires_at
      ? Date.parse(storedBooking.expires_at)
      : null;
    if (storedBookingExpiresAt && storedBookingExpiresAt <= Date.now()) {
      clearStoredBookingProgress(slug);
      return;
    }
    // A booking can exist without a payment when payment creation failed after
    // the seat was reserved. Keeping the booking id lets the resume panel finish
    // that step instead of leaving a held seat nobody can pay for.
    setActiveBookingId(storedBooking.id);
    setActivePaymentPublicToken(fetchStoredPaymentPublicToken(slug) ?? null);
  }, [slug]);

  function persistAttendeeDraft(nextAttendeeDetailsList, nextPaymentMethod) {
    const primaryAttendee = nextAttendeeDetailsList[0] ?? createEmptyAttendeeDetails();
    const savedDraft = {
      attendees: nextAttendeeDetailsList,
      full_name: primaryAttendee.full_name,
      phone_number: primaryAttendee.phone_number,
      email: primaryAttendee.email,
      payment_method: nextPaymentMethod,
    };
    const hasDraftContent =
      nextAttendeeDetailsList.some((attendeeDetails) =>
        Object.values(attendeeDetails).some((value) => value !== '' && value !== null)
      ) ||
      nextPaymentMethod !== null;
    if (!hasDraftContent) {
      clearStoredBookingDraft(slug);
    } else {
      storeBookingDraftLocally(slug, savedDraft);
    }

    const nextAttendeeProfile = {
      ...primaryAttendee,
      attendees: nextAttendeeDetailsList,
    };
    if (
      nextAttendeeDetailsList.some((attendeeDetails) =>
        Object.values(attendeeDetails).some(
          (profileValue) => profileValue !== '' && profileValue !== null
        )
      )
    ) {
      storeAttendeeProfileLocally(nextAttendeeProfile);
    }
  }

  function clearAttendeeFieldValidationError(attendeeIndex, fieldName) {
    setValidationErrors((previousValidationErrors) => {
      if (!previousValidationErrors.attendees?.[attendeeIndex]?.[fieldName]) {
        return previousValidationErrors;
      }
      const nextAttendeeErrors = previousValidationErrors.attendees.map(
        (attendeeErrors, currentIndex) => {
          if (currentIndex !== attendeeIndex) {
            return attendeeErrors;
          }
          const updatedAttendeeErrors = { ...attendeeErrors };
          delete updatedAttendeeErrors[fieldName];
          return updatedAttendeeErrors;
        }
      );
      const nextValidationErrors = {
        ...previousValidationErrors,
        attendees: nextAttendeeErrors,
      };
      if (!nextAttendeeErrors.some((errors) => Object.keys(errors).length > 0)) {
        delete nextValidationErrors.attendees;
      }
      return nextValidationErrors;
    });
  }

  function updateAttendeeField(attendeeIndex, fieldName, fieldValue) {
    const sanitizedFieldValue = sanitizeAttendeeFieldValueDuringInput(
      fieldName,
      fieldValue
    );
    const nextAttendeeDetailsList = attendeeDetailsList.map(
      (attendeeDetails, currentIndex) =>
        currentIndex === attendeeIndex
          ? { ...attendeeDetails, [fieldName]: sanitizedFieldValue }
          : attendeeDetails
    );
    setAttendeeDetailsList(nextAttendeeDetailsList);
    persistAttendeeDraft(nextAttendeeDetailsList, selectedPaymentMethod);
    clearAttendeeFieldValidationError(attendeeIndex, fieldName);
  }

  function handleAttendeeFieldBlur(attendeeIndex, fieldName, fieldValue) {
    let normalizedFieldValue = fieldValue;
    if (fieldName === 'full_name') {
      normalizedFieldValue = normalizeFullNameForBooking(fieldValue);
      if (normalizedFieldValue !== fieldValue) {
        const nextAttendeeDetailsList = attendeeDetailsList.map(
          (attendeeDetails, currentIndex) =>
            currentIndex === attendeeIndex
              ? { ...attendeeDetails, full_name: normalizedFieldValue }
              : attendeeDetails
        );
        setAttendeeDetailsList(nextAttendeeDetailsList);
        persistAttendeeDraft(nextAttendeeDetailsList, selectedPaymentMethod);
      }
    }

    const fieldErrors = validateSingleBookingFormField(
      fieldName,
      normalizedFieldValue,
      t
    );
    setValidationErrors((previousValidationErrors) => {
      const nextAttendeeErrors = attendeeDetailsList.map(
        (_, currentIndex) => ({
          ...(previousValidationErrors.attendees?.[currentIndex] ?? {}),
        })
      );
      const mergedAttendeeErrors = {
        ...nextAttendeeErrors[attendeeIndex],
        ...fieldErrors,
      };
      if (Object.keys(fieldErrors).length === 0) {
        delete mergedAttendeeErrors[fieldName];
      }
      nextAttendeeErrors[attendeeIndex] = mergedAttendeeErrors;
      const nextValidationErrors = {
        ...previousValidationErrors,
        attendees: nextAttendeeErrors,
      };
      if (!nextAttendeeErrors.some((errors) => Object.keys(errors).length > 0)) {
        delete nextValidationErrors.attendees;
      }
      return nextValidationErrors;
    });
  }

  function addAttendeeTicket() {
    if (attendeeDetailsList.length >= resolvedMaxTicketsPerBooking) {
      return;
    }
    const nextAttendeeDetailsList = [
      ...attendeeDetailsList,
      createEmptyAttendeeDetails(),
    ];
    setAttendeeDetailsList(nextAttendeeDetailsList);
    persistAttendeeDraft(nextAttendeeDetailsList, selectedPaymentMethod);
  }

  function removeAttendeeTicket(attendeeIndex) {
    if (attendeeDetailsList.length <= 1) {
      return;
    }
    const nextAttendeeDetailsList = attendeeDetailsList.filter(
      (_, currentIndex) => currentIndex !== attendeeIndex
    );
    setAttendeeDetailsList(nextAttendeeDetailsList);
    persistAttendeeDraft(nextAttendeeDetailsList, selectedPaymentMethod);
    setValidationErrors((previousValidationErrors) => {
      if (!previousValidationErrors.attendees) {
        return previousValidationErrors;
      }
      const nextAttendeeErrors = previousValidationErrors.attendees.filter(
        (_, currentIndex) => currentIndex !== attendeeIndex
      );
      const nextValidationErrors = {
        ...previousValidationErrors,
        attendees: nextAttendeeErrors,
      };
      if (!nextAttendeeErrors.some((errors) => Object.keys(errors).length > 0)) {
        delete nextValidationErrors.attendees;
      }
      return nextValidationErrors;
    });
  }

  function updatePaymentMethod(methodKey) {
    setSelectedPaymentMethod(methodKey);
    persistAttendeeDraft(attendeeDetailsList, methodKey);
    if (validationErrors.payment_method) {
      const nextValidationErrors = { ...validationErrors };
      delete nextValidationErrors.payment_method;
      setValidationErrors(nextValidationErrors);
    }
  }

  function validateForm() {
    return validateBookingGroupFormInput(
      attendeeDetailsList,
      selectedPaymentMethod,
      t
    );
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSubmitError(null);

    // A seat is already held for this browser. Creating another booking here
    // would take a second seat and orphan the first hold.
    if (activeBookingId) {
      return;
    }

    const errors = validateForm();
    setValidationErrors(errors);
    if (Object.keys(errors).length > 0) return;

    if (isTurnstileEnabled() && !turnstileToken) {
      setSubmitError(t('booking.errors.turnstileRequired'));
      return;
    }

    setIsSubmitting(true);
    try {
      const referralUtmSource = fetchStoredReferralSource(slug);
      const sanitizedAttendeesPayload = buildSanitizedAttendeesPayload(
        attendeeDetailsList
      );
      const createdBookingResult = await createBookingRecord(
        {
          attendees: sanitizedAttendeesPayload,
          ...(referralUtmSource ? { utm_source: referralUtmSource } : {}),
        },
        slug,
        turnstileToken
      );
      const createdBooking =
        createdBookingResult.booking ?? createdBookingResult.bookings?.[0];

      storeBookingRecordLocally(slug, createdBooking);
      clearStoredReferralSource(slug);

      let createdPaymentResult;
      try {
        createdPaymentResult = await createPaymentRecord({
          bookingId: createdBooking.id,
          bookingReferenceCode: createdBooking.ref,
          paymentMethod: selectedPaymentMethod,
        });
      } catch (paymentCreationError) {
        // The seat is already held. Surface the booking so "Continue to
        // payment" can finish this step instead of leaving an orphan hold.
        setActiveBookingId(createdBooking.id);
        setActivePaymentPublicToken(null);
        throw paymentCreationError;
      }

      storePaymentPublicTokenLocally(slug, createdPaymentResult.payment.public_token);
      clearStoredBookingDraft(slug);
      storeAttendeeProfileLocally({
        ...sanitizedAttendeesPayload[0],
        attendees: sanitizedAttendeesPayload,
      });

      router.push(
        buildPaymentPageUrlForPaymentPublicToken(createdPaymentResult.payment.public_token)
      );
    } catch (error) {
      if (isTurnstileEnabled()) {
        turnstileWidgetRef.current?.resetChallengeWidget();
        setTurnstileToken(null);
      }

      const errorCode = error.responseBody?.error;
      if (errorCode === 'TURNSTILE_TOKEN_REQUIRED') {
        setSubmitError(t('booking.errors.turnstileRequired'));
      } else if (errorCode === 'TURNSTILE_VERIFICATION_FAILED') {
        setSubmitError(t('booking.errors.turnstileFailed'));
      } else if (errorCode === 'TURNSTILE_VERIFICATION_UNAVAILABLE') {
        setSubmitError(t('booking.errors.turnstileUnavailable'));
      } else if (errorCode === 'INVALID_TICKET_COUNT') {
        setSubmitError(
          t('booking.errors.maxTickets', { max: resolvedMaxTicketsPerBooking })
        );
      } else if (
        errorCode === 'SOLD_OUT' ||
        error.responseBody?.seatsRemaining !== undefined
      ) {
        setSubmitError(t('booking.errors.soldOut'));
      } else if (errorCode) {
        setSubmitError(t('booking.errors.generic'));
      } else {
        setSubmitError(t('booking.errors.generic'));
      }
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDiscardActiveBooking() {
    clearStoredBookingProgress(slug);
    setActiveBookingId(null);
    setActivePaymentPublicToken(null);
  }

  // The payment record may be missing when the create call failed after the
  // seat was reserved. The backend returns the existing record for a repeated
  // request, so this retry can never create a second payment.
  async function resumeActiveBookingPayment() {
    if (activePaymentPublicToken) {
      router.push(buildPaymentPageUrlForPaymentPublicToken(activePaymentPublicToken));
      return;
    }

    setSubmitError(null);
    setIsSubmitting(true);
    try {
      const storedBookingRecord = fetchStoredBookingRecord(slug);
      const createdPaymentResult = await createPaymentRecord({
        bookingId: activeBookingId,
        bookingReferenceCode: storedBookingRecord?.ref,
        paymentMethod: selectedPaymentMethod,
      });
      storePaymentPublicTokenLocally(slug, createdPaymentResult.payment.public_token);
      clearStoredBookingDraft(slug);
      router.push(
        buildPaymentPageUrlForPaymentPublicToken(createdPaymentResult.payment.public_token)
      );
    } catch (error) {
      setSubmitError(
        error.responseBody?.message || error.message || t('booking.errors.generic')
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const hasActiveBooking = Boolean(activeBookingId);
  const combinedLocalTotal = Number(ticketPrice) * attendeeDetailsList.length;

  return (
    <>
      {hasActiveBooking && (
        <section className="notice-panel">
          <h2 className="notice-panel__title">{t('booking.resumeTitle')}</h2>
          <p className="notice-panel__note">{t('booking.resumeNote', { minutes: seatHoldMinutes })}</p>
          <div className="notice-panel__actions">
            <LoadingButton
              type="button"
              className="btn btn-primary"
              spinnerColor="#f2ede3"
              autoLoading={false}
              loading={isSubmitting}
              loadingLabel={t('loadingStates.preparingPayment')}
              onClick={resumeActiveBookingPayment}
            >
              {t('booking.resumePayment')}
            </LoadingButton>
            <LoadingButton
              type="button"
              className="btn btn-secondary"
              onClick={handleDiscardActiveBooking}
            >
              {t('booking.startOver')}
            </LoadingButton>
          </div>
        </section>
      )}

      <form className="form" onSubmit={handleSubmit} noValidate>
        {attendeeDetailsList.map((attendeeDetails, attendeeIndex) => {
          const attendeeErrors = validationErrors.attendees?.[attendeeIndex] ?? {};
          const fieldIdPrefix = `attendee-${attendeeIndex}`;
          return (
            <section className="attendee-ticket" key={fieldIdPrefix}>
              <div className="attendee-ticket__header">
                <h3 className="attendee-ticket__title">
                  {t('booking.ticketLabel', { number: attendeeIndex + 1 })}
                </h3>
                {attendeeDetailsList.length > 1 && (
                  <button
                    type="button"
                    className="btn btn-secondary attendee-ticket__remove"
                    onClick={() => removeAttendeeTicket(attendeeIndex)}
                  >
                    {t('booking.removeTicket')}
                  </button>
                )}
              </div>

              <label className="field">
                <span>{t('booking.fullName')}</span>
                <input
                  type="text"
                  value={attendeeDetails.full_name}
                  onChange={(e) =>
                    updateAttendeeField(attendeeIndex, 'full_name', e.target.value)
                  }
                  onBlur={(e) =>
                    handleAttendeeFieldBlur(
                      attendeeIndex,
                      'full_name',
                      e.target.value
                    )
                  }
                  autoComplete={attendeeIndex === 0 ? 'name' : 'off'}
                  maxLength={FULL_NAME_MAX_LENGTH}
                  aria-invalid={Boolean(attendeeErrors.full_name)}
                  aria-describedby={`${fieldIdPrefix}-full-name-error`}
                />
                {attendeeErrors.full_name && (
                  <span
                    className="field-error"
                    id={`${fieldIdPrefix}-full-name-error`}
                    role="alert"
                  >
                    {attendeeErrors.full_name}
                  </span>
                )}
              </label>

              <label className="field">
                <span>{t('booking.email')}</span>
                <input
                  type="email"
                  value={attendeeDetails.email}
                  onChange={(e) =>
                    updateAttendeeField(attendeeIndex, 'email', e.target.value)
                  }
                  onBlur={(e) =>
                    handleAttendeeFieldBlur(attendeeIndex, 'email', e.target.value)
                  }
                  autoComplete={attendeeIndex === 0 ? 'email' : 'off'}
                  maxLength="254"
                  aria-invalid={Boolean(attendeeErrors.email)}
                  aria-describedby={`${fieldIdPrefix}-email-error`}
                />
                {attendeeErrors.email && (
                  <span
                    className="field-error"
                    id={`${fieldIdPrefix}-email-error`}
                    role="alert"
                  >
                    {attendeeErrors.email}
                  </span>
                )}
              </label>

              <label className="field">
                <span>{t('booking.phoneNumber')}</span>
                <input
                  type="tel"
                  inputMode="tel"
                  value={attendeeDetails.phone_number}
                  onChange={(e) =>
                    updateAttendeeField(attendeeIndex, 'phone_number', e.target.value)
                  }
                  onBlur={(e) =>
                    handleAttendeeFieldBlur(
                      attendeeIndex,
                      'phone_number',
                      e.target.value
                    )
                  }
                  placeholder={phonePlaceholder}
                  autoComplete={attendeeIndex === 0 ? 'tel' : 'off'}
                  maxLength="16"
                  aria-invalid={Boolean(attendeeErrors.phone_number)}
                  aria-describedby={`${fieldIdPrefix}-phone-number-error`}
                />
                {attendeeErrors.phone_number && (
                  <span
                    className="field-error"
                    id={`${fieldIdPrefix}-phone-number-error`}
                    role="alert"
                  >
                    {attendeeErrors.phone_number}
                  </span>
                )}
              </label>
            </section>
          );
        })}

        <div className="attendee-ticket-actions">
          <button
            type="button"
            className="btn btn-secondary"
            disabled={attendeeDetailsList.length >= resolvedMaxTicketsPerBooking}
            onClick={addAttendeeTicket}
          >
            {t('booking.addTicket')}
          </button>
          <p className="muted">
            {t('booking.maxTicketsNote', { max: resolvedMaxTicketsPerBooking })}
          </p>
        </div>

        <p className="muted">
          {t('booking.combinedTotal', {
            count: attendeeDetailsList.length,
            currency,
            amount: formatLocalPrice(combinedLocalTotal),
          })}
        </p>

        <div className="method-list" role="radiogroup" aria-label={t('booking.paymentMethod')}>
          {paymentMethods.map((paymentMethodOption) => {
            const methodKey = paymentMethodOption.key;
            const isSelected = selectedPaymentMethod === methodKey;
            const label = t(paymentMethodOption.labelKey, {
              crypto: cryptoCurrency,
              network: cryptoNetwork,
            });

            return (
              <label
                key={methodKey}
                className={`method-card ${isSelected ? 'selected' : ''}`}
              >
                <input
                  type="radio"
                  name="payment-method"
                  value={methodKey}
                  checked={isSelected}
                  onChange={() => updatePaymentMethod(methodKey)}
                />
                <span>
                  <strong>{label}</strong>
                </span>
              </label>
            );
          })}
          {comingSoonPaymentMethods.map((paymentMethodOption) => (
            <label
              key={paymentMethodOption.key}
              className="method-card method-card--coming-soon"
              aria-disabled="true"
            >
              <input
                type="radio"
                name="payment-method"
                value={paymentMethodOption.key}
                disabled
              />
              <span>
                <strong>
                  {t(paymentMethodOption.labelKey, {
                    crypto: cryptoCurrency,
                    network: cryptoNetwork,
                  })}
                </strong>
                <span className="method-card__badge">{t('payment.comingSoon')}</span>
              </span>
            </label>
          ))}
          {validationErrors.payment_method && (
            <span className="field-error" id="paymentMethodFieldError" role="alert">
              {validationErrors.payment_method}
            </span>
          )}
        </div>

        <p className="muted">{t('booking.holdNote', { holdMinutes: seatHoldMinutes })}</p>

        <TurnstileWidget
          ref={turnstileWidgetRef}
          loadingLabel={t('loadingStates.securityCheck')}
          onTokenGenerated={setTurnstileToken}
          onTokenExpired={() => setTurnstileToken(null)}
          onChallengeError={() => setTurnstileChallengeFailed(true)}
        />
        {turnstileChallengeFailed && (
          <p className="error-banner">{t('booking.errors.turnstileUnavailable')}</p>
        )}

        {submitError && <p className="error-banner">{submitError}</p>}

        <LoadingButton
          type="submit"
          className="btn btn-primary form__submit"
          spinnerColor="#f2ede3"
          autoLoading={false}
          loading={isSubmitting}
          disabled={hasActiveBooking}
          loadingLabel={t('loadingStates.creatingBooking')}
        >
          {t('booking.submit')}
        </LoadingButton>
      </form>
    </>
  );
}
