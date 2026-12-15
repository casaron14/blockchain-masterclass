import {
  extractHostAccessTokenFromRequest,
} from './authmiddleware.js';
import { verifyUserToken } from '../utils/tokenUtils.js';

// Hosts hold a limited session that can only reach the check-in endpoints.
// Admin tokens are deliberately not accepted here; admins use their own page.
async function requireHostAccess(req, res, next) {
  const hostAccessToken = extractHostAccessTokenFromRequest(req);

  if (!hostAccessToken) {
    return res.status(401).json({ message: 'Host session required' });
  }

  try {
    const decodedHostToken = verifyUserToken(hostAccessToken);

    if (!decodedHostToken.isHost) {
      return res.status(403).json({ message: 'Host access required' });
    }

    return next();
  } catch (invalidHostTokenError) {
    return res.status(403).json({ message: 'Invalid or expired host session' });
  }
}

export default requireHostAccess;
