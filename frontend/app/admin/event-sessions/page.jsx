'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  adminDownloadArchivedEventBookingsCsv,
  adminFetchArchivedEventSessions,
  adminResetCurrentEvent,
} from '@/lib/api';
import { useAdmin } from '@/context/AdminContext';
import LoadingButton from '@/components/LoadingButton';
import TableLoadingSkeleton from '@/components/TableLoadingSkeleton';
import AdminSessionLoading from '@/components/AdminSessionLoading';
import { formatAdminTimestamp } from '@/lib/adminFormatting';

export default function AdminEventSessionsPage() {
  const router = useRouter();
  const { adminToken, isSessionRestoring } = useAdmin();

  const [sessionLabel, setSessionLabel] = useState('');
  const [confirmationText, setConfirmationText] = useState('');
  const [isResetting, setIsResetting] = useState(false);
  const [formError, setFormError] = useState(null);
  const [successMessage, setSuccessMessage] = useState(null);

  const [archivedSessions, setArchivedSessions] = useState([]);
  const [isLoadingSessions, setIsLoadingSessions] = useState(false);
  const [listError, setListError] = useState(null);
  const [listRefreshKey, setListRefreshKey] = useState(0);
  const [downloadingSessionId, setDownloadingSessionId] = useState(null);

  const refreshArchivedSessions = useCallback(() => {
    setListRefreshKey((currentKey) => currentKey + 1);
  }, []);

  useEffect(() => {
    if (isSessionRestoring) {
      return;
    }
    if (!adminToken) {
      router.replace('/admin/login');
      return;
    }

    setIsLoadingSessions(true);
    setListError(null);
    adminFetchArchivedEventSessions(adminToken)
      .then((responseBody) => {
        setArchivedSessions(responseBody.archivedSessions || []);
      })
      .catch((error) => {
        setListError(error.message || 'Archived events could not be loaded.');
      })
      .finally(() => setIsLoadingSessions(false));
  }, [isSessionRestoring, adminToken, listRefreshKey, router]);

  async function handleResetSubmit(event) {
    event.preventDefault();
    setFormError(null);
    setSuccessMessage(null);
    setIsResetting(true);

    try {
      const resetResult = await adminResetCurrentEvent(
        { sessionLabel, confirmationText },
        adminToken
      );
      setSuccessMessage(
        `Archived "${resetResult.archivedSession.sessionLabel}" ` +
          `(${resetResult.archivedSession.bookingCount} bookings) and cleared the live tables.`
      );
      setSessionLabel('');
      setConfirmationText('');
      refreshArchivedSessions();
    } catch (error) {
      setFormError(error.message || 'The event could not be reset.');
    } finally {
      setIsResetting(false);
    }
  }

  async function downloadArchivedBookingsCsv(archivedSession) {
    setListError(null);
    setDownloadingSessionId(archivedSession.id);

    try {
      await adminDownloadArchivedEventBookingsCsv(archivedSession.id, adminToken);
    } catch (error) {
      setListError(error.message || 'The archived bookings could not be downloaded.');
    } finally {
      setDownloadingSessionId(null);
    }
  }

  if (isSessionRestoring) {
    return <AdminSessionLoading />;
  }

  if (!adminToken) {
    return null;
  }

  const canSubmitReset =
    sessionLabel.trim().length > 0 &&
    confirmationText.trim() === sessionLabel.trim() &&
    !isResetting;

  return (
    <>
      <section className="card">
        <h2 className="card__title">Start the next event</h2>
        <p className="muted">
          This copies every attendee, booking, payment, receipt and delivery for the current
          event into the archive, then deletes the live rows. Referrers, admin accounts,
          settings, the treasury ledger and USDT scan state are kept. Receipt files stay in
          storage. This cannot be undone from the panel.
        </p>

        <form className="form" onSubmit={handleResetSubmit} noValidate>
          <label className="field">
            <span>Archived event name</span>
            <input
              type="text"
              value={sessionLabel}
              onChange={(event) => setSessionLabel(event.target.value)}
              placeholder="Blockchain Masterclass – December 2026"
              autoComplete="off"
              maxLength={120}
            />
          </label>
          <label className="field">
            <span>Type the archived event name to confirm</span>
            <input
              type="text"
              value={confirmationText}
              onChange={(event) => setConfirmationText(event.target.value)}
              autoComplete="off"
              maxLength={120}
            />
          </label>

          {formError && <p className="error-banner">{formError}</p>}
          {successMessage && <p className="success-banner">{successMessage}</p>}

          <LoadingButton
            type="submit"
            className="btn btn-primary"
            spinnerColor="#f2ede3"
            autoLoading={false}
            loading={isResetting}
            loadingLabel="Archiving and clearing…"
            disabled={!canSubmitReset}
          >
            Archive and clear current event
          </LoadingButton>
        </form>
      </section>

      <section className="card">
        <div className="admin-toolbar">
          <div>
            <h3 className="settings-section-title">Archived events</h3>
            <p className="muted">
              Previous events stay queryable here. Download a session to get its booking list
              as CSV.
            </p>
          </div>
          <LoadingButton
            type="button"
            className="btn btn-secondary"
            autoLoading={false}
            loading={isLoadingSessions}
            loadingLabel="Refreshing…"
            onClick={refreshArchivedSessions}
          >
            Refresh
          </LoadingButton>
        </div>

        {listError && <p className="error-banner">{listError}</p>}

        {isLoadingSessions ? (
          <TableLoadingSkeleton
            tableKind="bookings"
            rowCount={3}
            statusLabel="Fetching archived events…"
          />
        ) : archivedSessions.length === 0 ? (
          <p className="muted">No event has been archived yet.</p>
        ) : (
          <div className="table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Event</th>
                  <th>Archived at</th>
                  <th>Bookings</th>
                  <th>Payments</th>
                  <th>Export</th>
                </tr>
              </thead>
              <tbody>
                {archivedSessions.map((archivedSession) => (
                  <tr key={archivedSession.id}>
                    <td>{archivedSession.sessionLabel}</td>
                    <td>{formatAdminTimestamp(archivedSession.archivedAt)}</td>
                    <td>{archivedSession.bookingCount}</td>
                    <td>{archivedSession.paymentCount}</td>
                    <td>
                      <LoadingButton
                        type="button"
                        className="btn btn-secondary"
                        autoLoading={false}
                        loading={downloadingSessionId === archivedSession.id}
                        loadingLabel="Preparing…"
                        onClick={() => downloadArchivedBookingsCsv(archivedSession)}
                      >
                        Download CSV
                      </LoadingButton>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </>
  );
}
