import {
  buildBookingsCsvDocument,
  buildCsvExportFileName,
} from '../services/adminCsvExportService.js';

import {
  DuplicateEventSessionLabelError,
  InvalidEventResetRequestError,
  UnsettledMoneyBlocksEventResetError,
  fetchArchivedBookingsForEventSession,
  fetchArchivedEventSessionById,
  fetchArchivedEventSessionSummaries,
  resetCurrentEventAndArchiveBookings,
} from '../services/eventSessionArchiveService.js';

import { sendCsvFileDownloadResponse } from '../utils/csvDownloadResponse.js';

async function fetchEventSessionSummariesEndpoint(req, res) {
  try {
    const archivedSessions = await fetchArchivedEventSessionSummaries();
    return res.status(200).json({ archivedSessions });
  } catch (error) {
    console.error('Error fetching archived event sessions', error);
    return res.status(500).json({ message: 'Error fetching archived events' });
  }
}

async function resetCurrentEventEndpoint(req, res) {
  const { sessionLabel, confirmationText } = req.body ?? {};

  try {
    const resetResult = await resetCurrentEventAndArchiveBookings({
      sessionLabel,
      confirmationText,
    });
    return res.status(200).json(resetResult);
  } catch (error) {
    if (error instanceof InvalidEventResetRequestError) {
      return res.status(400).json({
        message: 'Validation failed',
        error: error.detailsMessage,
      });
    }

    if (error instanceof DuplicateEventSessionLabelError) {
      return res.status(409).json({ message: error.message });
    }

    if (error instanceof UnsettledMoneyBlocksEventResetError) {
      return res.status(409).json({
        message: error.message,
        blockingCounts: error.blockingCounts,
      });
    }

    console.error('Error resetting the current event', error);
    return res.status(500).json({ message: 'Error resetting the event' });
  }
}

async function exportArchivedEventSessionBookingsAsCsvEndpoint(req, res) {
  const archiveSessionId = parseInt(req.params.id, 10);

  try {
    const archivedSession = await fetchArchivedEventSessionById(archiveSessionId);
    if (!archivedSession) {
      return res.status(404).json({ message: 'Archived event not found' });
    }

    const archivedBookingRows = await fetchArchivedBookingsForEventSession(
      archiveSessionId
    );

    return sendCsvFileDownloadResponse(
      res,
      buildBookingsCsvDocument(archivedBookingRows),
      buildCsvExportFileName(`event-${archivedSession.sessionLabel}-bookings`)
    );
  } catch (error) {
    console.error('Error exporting archived event bookings as CSV', error);
    return res.status(500).json({ message: 'Error exporting archived bookings' });
  }
}

export default {
  fetchEventSessionSummariesEndpoint,
  resetCurrentEventEndpoint,
  exportArchivedEventSessionBookingsAsCsvEndpoint,
};
