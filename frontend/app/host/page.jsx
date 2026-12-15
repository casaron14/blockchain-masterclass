'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

import {
  hostFetchSession,
  hostLoginWithAccessCode,
  hostLogout,
  hostRecordBookingCheckIn,
} from '@/lib/api';
import { extractBookingReferenceFromScannedTicketValue } from '@/lib/checkInReferenceParsing';
import { formatAdminTimestamp } from '@/lib/adminFormatting';
import TicketQrScanner from '@/components/TicketQrScanner';

const HOST_SESSION_REJECTED_STATUSES = new Set([401, 403]);

function HostAccessCodeForm({ onAccessCodeSubmitted, isSubmitting, formError }) {
  const [accessCode, setAccessCode] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
    if (accessCode.trim() === '') {
      return;
    }
    onAccessCodeSubmitted(accessCode);
  }

  return (
    <section className="card host-card">
      <h2 className="card__title">Host check-in</h2>
      <p className="muted">
        Enter the access code from the organizer to open the ticket scanner on this
        device.
      </p>

      <form className="form" onSubmit={handleSubmit}>
        <label className="field">
          <span>Host access code</span>
          <input
            type="password"
            value={accessCode}
            onChange={(event) => setAccessCode(event.target.value)}
            autoComplete="current-password"
          />
        </label>
        {formError && <p className="error-banner">{formError}</p>}
        <button type="submit" className="btn btn-primary" disabled={isSubmitting}>
          {isSubmitting ? 'Opening check-in…' : 'Open check-in'}
        </button>
      </form>
    </section>
  );
}

export default function HostCheckInPage() {
  const [hostSessionStatus, setHostSessionStatus] = useState('checking');
  const [loginError, setLoginError] = useState(null);
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [manualReferenceCode, setManualReferenceCode] = useState('');
  const [checkInFeedback, setCheckInFeedback] = useState(null);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const isCheckingInRef = useRef(false);

  useEffect(() => {
    let isComponentCancelled = false;

    hostFetchSession()
      .then(() => {
        if (!isComponentCancelled) {
          setHostSessionStatus('authenticated');
        }
      })
      .catch(() => {
        if (!isComponentCancelled) {
          setHostSessionStatus('unauthenticated');
        }
      });

    return () => {
      isComponentCancelled = true;
    };
  }, []);

  const endHostSession = useCallback(() => {
    setHostSessionStatus('unauthenticated');
    setCheckInFeedback(null);
    setManualReferenceCode('');
  }, []);

  async function handleAccessCodeSubmitted(rawAccessCode) {
    setIsLoggingIn(true);
    setLoginError(null);
    try {
      await hostLoginWithAccessCode(rawAccessCode);
      setHostSessionStatus('authenticated');
    } catch (loginFailure) {
      setLoginError(loginFailure.message || 'The host access code was not accepted.');
    } finally {
      setIsLoggingIn(false);
    }
  }

  const recordCheckInForScannedValue = useCallback(
    async (rawScannedValue) => {
      if (isCheckingInRef.current) {
        return;
      }

      const bookingReferenceCode =
        extractBookingReferenceFromScannedTicketValue(rawScannedValue);

      if (!bookingReferenceCode) {
        setCheckInFeedback({
          tone: 'error',
          message: 'That code is not a ticket booking reference.',
        });
        return;
      }

      isCheckingInRef.current = true;
      setIsCheckingIn(true);
      setManualReferenceCode(bookingReferenceCode);

      try {
        const checkInResult = await hostRecordBookingCheckIn(bookingReferenceCode);
        const checkedInAtLabel = formatAdminTimestamp(checkInResult.checkedInAt);

        setCheckInFeedback({
          tone: checkInResult.outcome === 'checked_in' ? 'success' : 'info',
          message:
            checkInResult.outcome === 'checked_in'
              ? `Checked in ${checkInResult.attendeeName} (${checkInResult.bookingReferenceCode}) at ${checkedInAtLabel}.`
              : `Already checked in at ${checkedInAtLabel}.`,
        });
      } catch (checkInError) {
        if (HOST_SESSION_REJECTED_STATUSES.has(checkInError.status)) {
          endHostSession();
          setLoginError('Your host session ended. Enter the access code again.');
          return;
        }

        setCheckInFeedback({
          tone: 'error',
          message: checkInError.message || 'The attendee could not be checked in.',
        });
      } finally {
        isCheckingInRef.current = false;
        setIsCheckingIn(false);
      }
    },
    [endHostSession]
  );

  async function handleManualCheckInSubmit(event) {
    event.preventDefault();
    await recordCheckInForScannedValue(manualReferenceCode);
  }

  async function handleHostSignOut() {
    try {
      await hostLogout();
    } finally {
      endHostSession();
    }
  }

  if (hostSessionStatus === 'checking') {
    return (
      <section className="card host-card">
        <p className="muted">Opening host check-in…</p>
      </section>
    );
  }

  if (hostSessionStatus === 'unauthenticated') {
    return (
      <HostAccessCodeForm
        onAccessCodeSubmitted={handleAccessCodeSubmitted}
        isSubmitting={isLoggingIn}
        formError={loginError}
      />
    );
  }

  return (
    <section className="card host-card">
      <div className="admin-toolbar">
        <div>
          <h2 className="card__title">Scan a ticket</h2>
          <p className="muted">
            Point the camera at the attendee&apos;s ticket. The first scan records
            attendance; later scans only report that they are already in.
          </p>
        </div>
        <button
          type="button"
          className="btn btn-secondary"
          onClick={handleHostSignOut}
        >
          Sign out
        </button>
      </div>

      <TicketQrScanner
        onTicketScanned={recordCheckInForScannedValue}
        isPaused={isCheckingIn}
      />

      <form className="admin-filter-row" onSubmit={handleManualCheckInSubmit}>
        <label className="field">
          <span>Booking reference</span>
          <input
            type="text"
            value={manualReferenceCode}
            onChange={(event) => setManualReferenceCode(event.target.value)}
            placeholder="EVT-ABC234"
            autoComplete="off"
          />
        </label>
        <button type="submit" className="btn btn-primary" disabled={isCheckingIn}>
          {isCheckingIn ? 'Checking in…' : 'Check in'}
        </button>
      </form>

      {checkInFeedback && (
        <p className={`status-message ${checkInFeedback.tone}`}>
          {checkInFeedback.message}
        </p>
      )}
    </section>
  );
}
