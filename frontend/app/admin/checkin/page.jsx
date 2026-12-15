'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';

import {
  adminDownloadAttendanceCsv,
  adminFetchAttendanceReport,
  adminRecordBookingCheckIn,
} from '@/lib/api';
import { extractBookingReferenceFromScannedTicketValue } from '@/lib/checkInReferenceParsing';
import { formatAdminTimestamp } from '@/lib/adminFormatting';
import { useAdmin } from '@/context/AdminContext';
import AdminSessionLoading from '@/components/AdminSessionLoading';
import TicketQrScanner from '@/components/TicketQrScanner';

export default function AdminCheckInPage() {
  const router = useRouter();
  const { adminToken, isSessionRestoring } = useAdmin();

  const [manualReferenceCode, setManualReferenceCode] = useState('');
  const [checkInFeedback, setCheckInFeedback] = useState(null);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [attendanceReport, setAttendanceReport] = useState(null);
  const [isDownloadingCsv, setIsDownloadingCsv] = useState(false);
  const isCheckingInRef = useRef(false);
  const autoCheckedInReferenceRef = useRef(null);

  useEffect(() => {
    if (!isSessionRestoring && !adminToken) {
      router.replace('/admin/login');
    }
  }, [isSessionRestoring, adminToken, router]);

  const loadAttendanceReport = useCallback(async () => {
    if (!adminToken) {
      return;
    }

    try {
      const responseBody = await adminFetchAttendanceReport(adminToken);
      setAttendanceReport(responseBody.report);
    } catch (reportError) {
      // The scan result above is the important feedback; a stale report is
      // better than replacing it with a second error banner.
    }
  }, [adminToken]);

  useEffect(() => {
    loadAttendanceReport();
  }, [loadAttendanceReport]);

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
        const checkInResult = await adminRecordBookingCheckIn(
          bookingReferenceCode,
          adminToken
        );
        const checkedInAtLabel = formatAdminTimestamp(checkInResult.checkedInAt);

        setCheckInFeedback({
          tone: checkInResult.outcome === 'checked_in' ? 'success' : 'info',
          message:
            checkInResult.outcome === 'checked_in'
              ? `Checked in ${checkInResult.attendeeName} (${checkInResult.bookingReferenceCode}) at ${checkedInAtLabel}.`
              : `Already checked in at ${checkedInAtLabel}.`,
        });

        loadAttendanceReport();
      } catch (checkInError) {
        setCheckInFeedback({
          tone: 'error',
          message:
            checkInError.message || 'The attendee could not be checked in.',
        });
      } finally {
        isCheckingInRef.current = false;
        setIsCheckingIn(false);
      }
    },
    [adminToken, loadAttendanceReport]
  );

  useEffect(() => {
    if (isSessionRestoring || !adminToken) {
      return;
    }

    const bookingReferenceFromUrl = new URLSearchParams(
      window.location.search
    ).get('ref');

    if (
      !bookingReferenceFromUrl ||
      autoCheckedInReferenceRef.current === bookingReferenceFromUrl
    ) {
      return;
    }

    autoCheckedInReferenceRef.current = bookingReferenceFromUrl;
    recordCheckInForScannedValue(bookingReferenceFromUrl);
  }, [adminToken, isSessionRestoring, recordCheckInForScannedValue]);

  async function handleManualCheckInSubmit(event) {
    event.preventDefault();
    await recordCheckInForScannedValue(manualReferenceCode);
  }

  async function downloadAttendanceCsv() {
    setIsDownloadingCsv(true);
    try {
      await adminDownloadAttendanceCsv(adminToken);
    } catch (downloadError) {
      setCheckInFeedback({
        tone: 'error',
        message: downloadError.message || 'The attendance CSV could not be downloaded.',
      });
    } finally {
      setIsDownloadingCsv(false);
    }
  }

  if (isSessionRestoring) {
    return <AdminSessionLoading />;
  }

  if (!adminToken) {
    return null;
  }

  const checkedInCount = attendanceReport?.checkedInCount ?? 0;
  const confirmedCount = attendanceReport?.confirmedCount ?? 0;
  const recentCheckIns = attendanceReport?.recentCheckIns ?? [];

  return (
    <>
      <section className="card">
        <div className="admin-toolbar">
          <div>
            <h2 className="card__title">Check-in</h2>
            <p className="muted">
              Point the camera at the attendee&apos;s ticket. The first scan records
              attendance; later scans only report that they are already in.
            </p>
          </div>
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
          <button
            type="submit"
            className="btn btn-primary"
            disabled={isCheckingIn}
          >
            {isCheckingIn ? 'Checking in…' : 'Check in'}
          </button>
        </form>

        {checkInFeedback && (
          <p className={`status-message ${checkInFeedback.tone}`}>
            {checkInFeedback.message}
          </p>
        )}
      </section>

      <section className="card">
        <div className="admin-toolbar">
          <div>
            <h2 className="card__title">Attendance</h2>
            <p className="muted">
              {checkedInCount} of {confirmedCount} confirmed attendees checked in.
            </p>
          </div>
          <button
            type="button"
            className="btn btn-secondary"
            disabled={isDownloadingCsv || checkedInCount === 0}
            onClick={downloadAttendanceCsv}
          >
            {isDownloadingCsv ? 'Preparing CSV…' : 'Download attendance CSV'}
          </button>
        </div>

        {recentCheckIns.length === 0 ? (
          <p className="muted">No check-ins yet.</p>
        ) : (
          <ul className="attendance-list">
            {recentCheckIns.map((checkInRecord) => (
              <li key={`${checkInRecord.ref}-${checkInRecord.checked_in_at}`}>
                <span>
                  {checkInRecord.full_name} · {checkInRecord.ref}
                </span>
                <span>{formatAdminTimestamp(checkInRecord.checked_in_at)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
