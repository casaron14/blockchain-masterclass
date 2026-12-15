import bcrypt from 'bcrypt';

import pool from '../config/db.js';

const HOST_ACCESS_CODE_MIN_LENGTH = 8;
const HOST_ACCESS_CODE_MAX_LENGTH = 64;
const HOST_ACCESS_CODE_SALT_ROUNDS = 10;

export class InvalidHostAccessCodeError extends Error {
  constructor(detailsMessage) {
    super(`Invalid host access code: ${detailsMessage}`);
    this.name = 'InvalidHostAccessCodeError';
    this.code = 'INVALID_HOST_ACCESS_CODE';
    this.detailsMessage = detailsMessage;
  }
}

export async function setHostCheckInAccessCode(rawAccessCode) {
  const accessCode = String(rawAccessCode ?? '').trim();

  if (
    accessCode.length < HOST_ACCESS_CODE_MIN_LENGTH ||
    accessCode.length > HOST_ACCESS_CODE_MAX_LENGTH
  ) {
    throw new InvalidHostAccessCodeError(
      `access code must be ${HOST_ACCESS_CODE_MIN_LENGTH}-${HOST_ACCESS_CODE_MAX_LENGTH} characters`
    );
  }

  const hashedAccessCode = await bcrypt.hash(
    accessCode,
    HOST_ACCESS_CODE_SALT_ROUNDS
  );

  await pool.query(
    `INSERT INTO host_check_in_credentials (id, hashed_access_code, updated_at)
     VALUES (1, $1, now())
     ON CONFLICT (id)
     DO UPDATE SET hashed_access_code = EXCLUDED.hashed_access_code,
                   updated_at = now()`,
    [hashedAccessCode]
  );

  return fetchHostCheckInAccessCodeStatus();
}

export async function verifyHostCheckInAccessCode(rawAccessCode) {
  const accessCode = String(rawAccessCode ?? '').trim();
  if (!accessCode) {
    return false;
  }

  const result = await pool.query(
    'SELECT hashed_access_code FROM host_check_in_credentials WHERE id = 1'
  );
  const credentialRow = result.rows[0];

  if (!credentialRow) {
    return false;
  }

  return bcrypt.compare(accessCode, credentialRow.hashed_access_code);
}

export async function fetchHostCheckInAccessCodeStatus() {
  const result = await pool.query(
    'SELECT updated_at FROM host_check_in_credentials WHERE id = 1'
  );
  const credentialRow = result.rows[0];

  return {
    isConfigured: Boolean(credentialRow),
    updatedAt: credentialRow?.updated_at ?? null,
  };
}
