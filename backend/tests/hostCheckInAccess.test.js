import { test, before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';

import { createApplication } from '../app.js';
import pool from '../config/db.js';
import {
  InvalidHostAccessCodeError,
  fetchHostCheckInAccessCodeStatus,
  setHostCheckInAccessCode,
  verifyHostCheckInAccessCode,
} from '../services/hostCheckInAccessCodeService.js';
import {
  createBookingRecordWithActiveSeatHold,
  confirmBookingSeatWithinCapacity,
} from '../services/bookingService.js';
import { signFullAdminToken, signHostAccessToken } from '../utils/tokenUtils.js';

const HOST_ACCESS_CODE = 'gate-code-2026';

let httpServer;
let apiBaseUrl;

before(async () => {
  httpServer = createApplication().listen(0);
  await new Promise((resolve) => httpServer.once('listening', resolve));
  apiBaseUrl = `http://127.0.0.1:${httpServer.address().port}`;
});

after(async () => {
  await new Promise((resolve) => httpServer.close(resolve));
});

async function resetDatabaseState() {
  await pool.query('TRUNCATE bookings CASCADE');
  await pool.query('DELETE FROM host_check_in_credentials');
  await pool.query('UPDATE seat_capacity SET confirmed_count = 0 WHERE id = 1');
}

beforeEach(resetDatabaseState);

async function createConfirmedBooking(attendeeDetails = {}) {
  const bookingRecord = await createBookingRecordWithActiveSeatHold({
    full_name: 'Host Check In Attendee',
    email: 'host-checkin@example.com',
    phone_number: '+255712345693',
    ...attendeeDetails,
  });
  return confirmBookingSeatWithinCapacity(bookingRecord.id);
}

function extractCookiePair(response, cookieName) {
  const setCookieHeader = response.headers.get('set-cookie') ?? '';
  const cookieSegment = setCookieHeader
    .split(';')
    .map((segment) => segment.trim())
    .find((segment) => segment.startsWith(`${cookieName}=`));

  return cookieSegment ?? null;
}

async function logInAsHost(accessCode = HOST_ACCESS_CODE) {
  return fetch(`${apiBaseUrl}/api/host/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ accessCode }),
  });
}

test('the access code is stored as a hash, never as plain text', async () => {
  await setHostCheckInAccessCode(HOST_ACCESS_CODE);

  const storedCredential = await pool.query(
    'SELECT hashed_access_code FROM host_check_in_credentials WHERE id = 1'
  );

  assert.ok(storedCredential.rows[0].hashed_access_code);
  assert.notEqual(storedCredential.rows[0].hashed_access_code, HOST_ACCESS_CODE);

  const accessCodeStatus = await fetchHostCheckInAccessCodeStatus();
  assert.equal(accessCodeStatus.isConfigured, true);
  assert.ok(accessCodeStatus.updatedAt);
});

test('the stored code verifies only the matching access code', async () => {
  await setHostCheckInAccessCode(HOST_ACCESS_CODE);

  assert.equal(await verifyHostCheckInAccessCode(HOST_ACCESS_CODE), true);
  assert.equal(await verifyHostCheckInAccessCode('wrong-code-2026'), false);
  assert.equal(await verifyHostCheckInAccessCode(''), false);
});

test('an access code shorter than the minimum is rejected', async () => {
  await assert.rejects(
    () => setHostCheckInAccessCode('short'),
    InvalidHostAccessCodeError
  );
});

test('host login rejects a wrong access code and accepts the right one', async () => {
  await setHostCheckInAccessCode(HOST_ACCESS_CODE);

  const rejectedLogin = await logInAsHost('wrong-code-2026');
  assert.equal(rejectedLogin.status, 401);

  const acceptedLogin = await logInAsHost();
  assert.equal(acceptedLogin.status, 200);
  assert.ok(extractCookiePair(acceptedLogin, 'host_jwt'));
});

test('host login reports that check-in is closed when no code is set', async () => {
  const loginResponse = await logInAsHost();

  assert.equal(loginResponse.status, 409);
});

test('a valid host session can record a check-in', async () => {
  await setHostCheckInAccessCode(HOST_ACCESS_CODE);
  const confirmedBooking = await createConfirmedBooking();

  const loginResponse = await logInAsHost();
  const hostCookie = extractCookiePair(loginResponse, 'host_jwt');

  const checkInResponse = await fetch(`${apiBaseUrl}/api/host/checkin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: hostCookie },
    body: JSON.stringify({ bookingReferenceCode: `EVT-${confirmedBooking.ref}` }),
  });
  const checkInBody = await checkInResponse.json();

  assert.equal(checkInResponse.status, 200);
  assert.equal(checkInBody.outcome, 'checked_in');
  assert.equal(checkInBody.bookingReferenceCode, confirmedBooking.ref);
});

test('check-in without a host session is rejected', async () => {
  const confirmedBooking = await createConfirmedBooking();

  const checkInResponse = await fetch(`${apiBaseUrl}/api/host/checkin`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ bookingReferenceCode: confirmedBooking.ref }),
  });

  assert.equal(checkInResponse.status, 401);
});

test('an admin token cannot use the host check-in endpoint', async () => {
  const confirmedBooking = await createConfirmedBooking();
  const adminToken = signFullAdminToken(1, true);

  const checkInResponse = await fetch(`${apiBaseUrl}/api/host/checkin`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ bookingReferenceCode: confirmedBooking.ref }),
  });

  assert.equal(checkInResponse.status, 403);
});

test('a host session cannot reach admin endpoints', async () => {
  await setHostCheckInAccessCode(HOST_ACCESS_CODE);
  const loginResponse = await logInAsHost();
  const hostCookie = extractCookiePair(loginResponse, 'host_jwt');

  const adminResponse = await fetch(`${apiBaseUrl}/api/admin/report`, {
    headers: { Cookie: hostCookie },
  });

  assert.equal(adminResponse.status, 401);

  const hostBearerResponse = await fetch(`${apiBaseUrl}/api/admin/report`, {
    headers: { Authorization: `Bearer ${signHostAccessToken()}` },
  });

  assert.equal(hostBearerResponse.status, 403);
});

test('only an admin can read or rotate the host access code', async () => {
  const unauthenticatedResponse = await fetch(
    `${apiBaseUrl}/api/admin/host-access-code`
  );
  assert.equal(unauthenticatedResponse.status, 401);

  const adminToken = signFullAdminToken(1, true);
  const updateResponse = await fetch(`${apiBaseUrl}/api/admin/host-access-code`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${adminToken}`,
    },
    body: JSON.stringify({ accessCode: HOST_ACCESS_CODE }),
  });
  const updateBody = await updateResponse.json();

  assert.equal(updateResponse.status, 200);
  assert.equal(updateBody.status.isConfigured, true);

  const statusResponse = await fetch(`${apiBaseUrl}/api/admin/host-access-code`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  const statusBody = await statusResponse.json();

  assert.equal(statusResponse.status, 200);
  assert.equal(statusBody.status.isConfigured, true);
  assert.equal(statusBody.status.accessCode, undefined);
});
