import {
  InvalidHostAccessCodeError,
  fetchHostCheckInAccessCodeStatus,
  setHostCheckInAccessCode,
} from '../services/hostCheckInAccessCodeService.js';

async function fetchHostAccessCodeStatusEndpoint(req, res) {
  try {
    const hostAccessCodeStatus = await fetchHostCheckInAccessCodeStatus();
    return res.status(200).json({ status: hostAccessCodeStatus });
  } catch (error) {
    console.error('Error fetching host access code status', error);
    return res.status(500).json({ message: 'Error fetching host access code status' });
  }
}

async function updateHostAccessCodeEndpoint(req, res) {
  const { accessCode } = req.body ?? {};

  if (typeof accessCode !== 'string' || accessCode.trim() === '') {
    return res.status(400).json({ message: 'A host access code is required' });
  }

  try {
    const hostAccessCodeStatus = await setHostCheckInAccessCode(accessCode);
    return res.status(200).json({ status: hostAccessCodeStatus });
  } catch (error) {
    if (error instanceof InvalidHostAccessCodeError) {
      return res.status(400).json({
        message: 'Validation failed',
        error: error.detailsMessage,
      });
    }

    console.error('Error updating host access code', error);
    return res.status(500).json({ message: 'Error updating host access code' });
  }
}

export default {
  fetchHostAccessCodeStatusEndpoint,
  updateHostAccessCodeEndpoint,
};
