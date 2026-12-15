import express from 'express';

import eventCheckInController from '../controller/eventCheckInController.js';
import hostAuthController from '../controller/hostAuthController.js';
import requireHostAccess from '../middleware/hostAuthMiddleware.js';
import { preventSensitiveResponseCaching } from '../middleware/httpSecurityMiddleware.js';
import {
  createHostCheckInRateLimiter,
  createHostLoginRateLimiter,
} from '../middleware/rateLimiter.js';

const router = express.Router();

router.use(preventSensitiveResponseCaching);

router.post(
  '/login',
  createHostLoginRateLimiter(),
  hostAuthController.loginHostWithAccessCodeEndpoint
);

router.post('/logout', hostAuthController.logoutHostEndpoint);

router.get(
  '/session',
  requireHostAccess,
  hostAuthController.readHostSessionEndpoint
);

// A host can only record a check-in. The attendance report and CSV stay on the
// admin router.
router.post(
  '/checkin',
  createHostCheckInRateLimiter(),
  requireHostAccess,
  eventCheckInController.recordBookingCheckInEndpoint
);

export default router;
