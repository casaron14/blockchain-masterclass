import {
  fetchHostCheckInAccessCodeStatus,
  verifyHostCheckInAccessCode,
} from '../services/hostCheckInAccessCodeService.js';

import {
  clearHostAccessCookie,
  setHostAccessCookie,
  signHostAccessToken,
} from '../utils/tokenUtils.js';

async function loginHostWithAccessCodeEndpoint(req, res) {
  const { accessCode } = req.body ?? {};

  if (typeof accessCode !== 'string' || accessCode.trim() === '') {
    return res.status(400).json({ message: 'Host access code is required' });
  }

  try {
    const hostAccessCodeStatus = await fetchHostCheckInAccessCodeStatus();

    if (!hostAccessCodeStatus.isConfigured) {
      return res
        .status(409)
        .json({ message: 'Host check-in is not enabled. Ask the organizer for access.' });
    }

    const accessCodeIsValid = await verifyHostCheckInAccessCode(accessCode);

    if (!accessCodeIsValid) {
      return res.status(401).json({ message: 'Invalid host access code' });
    }

    setHostAccessCookie(res, signHostAccessToken());
    return res.status(200).json({ message: 'Host session started' });
  } catch (error) {
    console.error('Error starting host session', error);
    return res.status(500).json({ message: 'Error starting host session' });
  }
}

async function readHostSessionEndpoint(req, res) {
  return res.status(200).json({ authenticated: true });
}

async function logoutHostEndpoint(req, res) {
  clearHostAccessCookie(res);
  return res.status(200).json({ message: 'Host session ended' });
}

export default {
  loginHostWithAccessCodeEndpoint,
  readHostSessionEndpoint,
  logoutHostEndpoint,
};
