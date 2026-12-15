import { verifyUserToken } from '../utils/tokenUtils.js';

export const AUTH_REQUIRED = 'AUTH_REQUIRED';
export const FORBIDDEN = 'FORBIDDEN';

export function extractBearerTokenFromRequest(req) {
  const authHeader = req.headers['authorization'];
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.split(' ')[1];
  }
  return null;
}

export function extractCookieValueFromRequest(req, cookieName) {
  const cookieHeader = req.headers['cookie'];
  if (typeof cookieHeader !== 'string' || cookieHeader.length === 0) {
    return null;
  }

  const requestedCookie = cookieHeader
    .split(';')
    .map((cookieSegment) => cookieSegment.trim())
    .find((cookieSegment) => cookieSegment.startsWith(`${cookieName}=`));

  if (!requestedCookie) {
    return null;
  }

  const requestedCookieValue = requestedCookie.slice(cookieName.length + 1);
  try {
    return decodeURIComponent(requestedCookieValue);
  } catch {
    return requestedCookieValue;
  }
}

export function extractJwtCookieFromRequest(req) {
  return extractCookieValueFromRequest(req, 'jwt');
}

export function extractAdminAccessTokenFromRequest(req) {
  return extractBearerTokenFromRequest(req) ?? extractJwtCookieFromRequest(req);
}

export function extractHostAccessTokenFromRequest(req) {
  return (
    extractBearerTokenFromRequest(req) ??
    extractCookieValueFromRequest(req, 'host_jwt')
  );
}

export function createTokenVerificationMiddleware({
  requireAdmin = false,
  requireTotpVerified = false,
} = {}) {
  return async (req, res, next) => {
    const token = extractAdminAccessTokenFromRequest(req);
    if (!token) {
      return res.status(401).json({ message: 'Authorization token missing' });
    }

    try {
      const decodedToken = verifyUserToken(token);
      req.user = decodedToken;
      if (requireAdmin && !decodedToken.isAdmin) {
        return res.status(403).json({ message: 'Admin access required' });
      }
      if (requireTotpVerified && !decodedToken.totpVerified) {
        return res.status(403).json({ message: 'Second factor verification required' });
      }
      next();
    } catch (error) {
      return res.status(403).json({ message: 'Invalid or expired token' });
    }
  };
}

export default createTokenVerificationMiddleware({ requireAdmin: false });