import {
  CHECK_IN_OUTCOME_ALREADY_CHECKED_IN,
  CHECK_IN_OUTCOME_BOOKING_NOT_CONFIRMED,
  CHECK_IN_OUTCOME_BOOKING_NOT_FOUND,
  CHECK_IN_OUTCOME_CHECKED_IN,
  fetchCheckedInAttendeeRecordsForExport,
  fetchEventAttendanceReport,
  recordBookingCheckInByScannedReference,
} from '../services/eventCheckInService.js';

import {
  buildAttendanceCsvDocument,
  buildCsvExportFileName,
} from '../services/adminCsvExportService.js';

import { sendCsvFileDownloadResponse } from '../utils/csvDownloadResponse.js';

function buildCheckInResponseBody(checkInResult) {
  return {
    outcome: checkInResult.outcome,
    bookingReferenceCode: checkInResult.booking?.ref ?? null,
    attendeeName: checkInResult.booking?.full_name ?? null,
    checkedInAt: checkInResult.checkedInAt ?? null,
  };
}

async function recordBookingCheckInEndpoint(req, res) {
  const { bookingReferenceCode } = req.body ?? {};

  if (typeof bookingReferenceCode !== 'string' || bookingReferenceCode.trim() === '') {
    return res.status(400).json({ message: 'Booking reference is required' });
  }

  try {
    const checkInResult = await recordBookingCheckInByScannedReference(
      bookingReferenceCode
    );

    if (checkInResult.outcome === CHECK_IN_OUTCOME_BOOKING_NOT_FOUND) {
      return res.status(404).json({ message: 'No booking matches this ticket' });
    }

    if (checkInResult.outcome === CHECK_IN_OUTCOME_BOOKING_NOT_CONFIRMED) {
      return res
        .status(409)
        .json({ message: 'This booking is not confirmed and paid, so it cannot check in' });
    }

    if (
      checkInResult.outcome === CHECK_IN_OUTCOME_CHECKED_IN ||
      checkInResult.outcome === CHECK_IN_OUTCOME_ALREADY_CHECKED_IN
    ) {
      return res.status(200).json(buildCheckInResponseBody(checkInResult));
    }

    return res.status(500).json({ message: 'Unexpected check-in result' });
  } catch (error) {
    console.error('Error recording booking check-in', error);
    return res.status(500).json({ message: 'Error recording check-in' });
  }
}

async function fetchAttendanceReportEndpoint(req, res) {
  try {
    const attendanceReport = await fetchEventAttendanceReport();
    return res.status(200).json({ report: attendanceReport });
  } catch (error) {
    console.error('Error fetching attendance report', error);
    return res.status(500).json({ message: 'Error fetching attendance report' });
  }
}

async function exportAttendanceCsvEndpoint(req, res) {
  try {
    const checkedInAttendeeRecords = await fetchCheckedInAttendeeRecordsForExport();
    return sendCsvFileDownloadResponse(
      res,
      buildAttendanceCsvDocument(checkedInAttendeeRecords),
      buildCsvExportFileName('attendance')
    );
  } catch (error) {
    console.error('Error exporting attendance CSV', error);
    return res.status(500).json({ message: 'Error exporting attendance' });
  }
}

export default {
  recordBookingCheckInEndpoint,
  fetchAttendanceReportEndpoint,
  exportAttendanceCsvEndpoint,
};
