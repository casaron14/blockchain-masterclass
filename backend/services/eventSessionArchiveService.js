import pool from '../config/db.js';

// Every table whose rows belong to one event and are copied into the archive
// schema before the live rows are deleted. Reuse this list for both the insert
// and the verification step so they can never drift apart.
export const ARCHIVED_EVENT_TABLE_NAMES = Object.freeze([
  'bookings',
  'payments',
  'orders',
  'deposit_addresses',
  'deposits_observed',
  'payment_webhooks',
  'payment_webhook_errors',
  'blockchain_transactions',
  'blockchain_transaction_errors',
  'blockchain_transaction_webhooks',
  'azampesa',
  'ticket_deliveries',
  'reminder_deliveries',
  'payment_receipts',
  'offline_payment_receipts',
  'payment_review_flags',
]);

const MAX_SESSION_LABEL_LENGTH = 120;
const RESET_SERIALIZATION_LOCK_KEY = 'archive_current_event_session';
const CONTROL_CHARACTER_PATTERN = /[\u0000-\u001f\u007f]/;

export class InvalidEventResetRequestError extends Error {
  constructor(detailsMessage) {
    super(`Invalid event reset request: ${detailsMessage}`);
    this.name = 'InvalidEventResetRequestError';
    this.code = 'INVALID_EVENT_RESET_REQUEST';
    this.detailsMessage = detailsMessage;
  }
}

export class DuplicateEventSessionLabelError extends Error {
  constructor(sessionLabel) {
    super(`An archived event already uses the session label "${sessionLabel}"`);
    this.name = 'DuplicateEventSessionLabelError';
    this.code = 'DUPLICATE_EVENT_SESSION_LABEL';
  }
}

export class UnsettledMoneyBlocksEventResetError extends Error {
  constructor(blockingCounts) {
    super(
      'The current event still has money in flight: ' +
        `${blockingCounts.pendingOrderCount} pending crypto order(s), ` +
        `${blockingCounts.unfinalizedDepositCount} unfinalized deposit(s), ` +
        `${blockingCounts.unreviewedOfflineReceiptCount} unreviewed Lipa Namba receipt(s), ` +
        `${blockingCounts.unresolvedReviewFlagCount} unresolved payment review flag(s). ` +
        'Settle or expire them before starting the next event.'
    );
    this.name = 'UnsettledMoneyBlocksEventResetError';
    this.code = 'UNSETTLED_MONEY_BLOCKS_EVENT_RESET';
    this.blockingCounts = blockingCounts;
  }
}

export function normalizeEventSessionLabel(rawSessionLabel) {
  if (typeof rawSessionLabel !== 'string') {
    throw new InvalidEventResetRequestError('sessionLabel must be a string');
  }

  const trimmedSessionLabel = rawSessionLabel.trim();

  if (trimmedSessionLabel.length === 0) {
    throw new InvalidEventResetRequestError('sessionLabel cannot be empty');
  }

  if (trimmedSessionLabel.length > MAX_SESSION_LABEL_LENGTH) {
    throw new InvalidEventResetRequestError(
      `sessionLabel cannot be longer than ${MAX_SESSION_LABEL_LENGTH} characters`
    );
  }

  if (CONTROL_CHARACTER_PATTERN.test(trimmedSessionLabel)) {
    throw new InvalidEventResetRequestError(
      'sessionLabel cannot contain control characters'
    );
  }

  return trimmedSessionLabel;
}

function assertConfirmedEventReset({
  normalizedSessionLabel,
  confirmationText,
}) {
  if (
    typeof confirmationText !== 'string' ||
    confirmationText.trim() !== normalizedSessionLabel
  ) {
    throw new InvalidEventResetRequestError(
      'confirmationText must exactly match the session label'
    );
  }
}

async function readUnsettledMoneyCounts(databaseClient) {
  const result = await databaseClient.query(`
    SELECT
      (SELECT COUNT(*)::int FROM orders WHERE status = 'pending')
        AS pending_order_count,
      (SELECT COUNT(*)::int FROM deposits_observed WHERE is_finalized = false)
        AS unfinalized_deposit_count,
      (SELECT COUNT(*)::int FROM offline_payment_receipts WHERE status = 'submitted')
        AS unreviewed_offline_receipt_count,
      (SELECT COUNT(*)::int FROM payment_review_flags WHERE resolved_at IS NULL)
        AS unresolved_review_flag_count
  `);

  const countsRow = result.rows[0];

  return {
    pendingOrderCount: Number(countsRow.pending_order_count),
    unfinalizedDepositCount: Number(countsRow.unfinalized_deposit_count),
    unreviewedOfflineReceiptCount: Number(
      countsRow.unreviewed_offline_receipt_count
    ),
    unresolvedReviewFlagCount: Number(countsRow.unresolved_review_flag_count),
  };
}

function findBlockingMoneyCounts(unsettledMoneyCounts) {
  const hasUnsettledMoney =
    unsettledMoneyCounts.pendingOrderCount > 0 ||
    unsettledMoneyCounts.unfinalizedDepositCount > 0 ||
    unsettledMoneyCounts.unreviewedOfflineReceiptCount > 0 ||
    unsettledMoneyCounts.unresolvedReviewFlagCount > 0;

  return hasUnsettledMoney ? unsettledMoneyCounts : null;
}

async function assertSessionLabelIsUnused(databaseClient, sessionLabel) {
  const existingSessionResult = await databaseClient.query(
    'SELECT 1 FROM archive.event_sessions WHERE session_label = $1',
    [sessionLabel]
  );

  if (existingSessionResult.rowCount > 0) {
    throw new DuplicateEventSessionLabelError(sessionLabel);
  }
}

async function countLiveRows(databaseClient, tableName) {
  const result = await databaseClient.query(
    `SELECT COUNT(*)::int AS row_count FROM public.${tableName}`
  );
  return Number(result.rows[0].row_count);
}

async function copyLiveRowsIntoArchive(databaseClient, tableName, archiveSessionId) {
  // The archive tables were created with LIKE, and then grew archive_session_id.
  // Copying `SELECT *` assumes both tables keep the same column order, so a new
  // live column silently broke the insert. Name the shared columns explicitly.
  const liveColumnsResult = await databaseClient.query(
    `SELECT column_name
       FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = $1
      ORDER BY ordinal_position`,
    [tableName]
  );
  const quotedLiveColumnList = liveColumnsResult.rows
    .map((columnRow) => `"${columnRow.column_name.replaceAll('"', '""')}"`)
    .join(', ');

  const result = await databaseClient.query(
    `WITH archived_rows AS (
       INSERT INTO archive.${tableName} (${quotedLiveColumnList}, archive_session_id)
       SELECT ${quotedLiveColumnList}, $1 FROM public.${tableName}
       RETURNING 1
     )
     SELECT COUNT(*)::int AS archived_row_count FROM archived_rows`,
    [archiveSessionId]
  );
  return Number(result.rows[0].archived_row_count);
}

async function archiveAndVerifyAllLiveRows(
  databaseClient,
  archiveSessionId
) {
  const archivedRowCounts = {};

  for (const tableName of ARCHIVED_EVENT_TABLE_NAMES) {
    const liveRowCount = await countLiveRows(databaseClient, tableName);
    const archivedRowCount = await copyLiveRowsIntoArchive(
      databaseClient,
      tableName,
      archiveSessionId
    );

    // Deleting the live rows is irreversible, so the copy must be proven
    // complete before the delete runs in this same transaction.
    if (archivedRowCount !== liveRowCount) {
      throw new Error(
        `Archive verification failed for ${tableName}: ` +
          `expected ${liveRowCount} rows, archived ${archivedRowCount}`
      );
    }

    archivedRowCounts[tableName] = archivedRowCount;
  }

  return archivedRowCounts;
}

export async function resetCurrentEventAndArchiveBookings({
  sessionLabel,
  confirmationText,
  databasePool = pool,
}) {
  const normalizedSessionLabel = normalizeEventSessionLabel(sessionLabel);
  assertConfirmedEventReset({
    normalizedSessionLabel,
    confirmationText,
  });

  const databaseClient = await databasePool.connect();

  try {
    await databaseClient.query('BEGIN');

    // Serializes two admins clicking the reset at once. The table locks stop
    // any booking, listener, receipt or delivery write from slipping in between
    // the archive copy and the delete.
    await databaseClient.query(
      'SELECT pg_advisory_xact_lock(hashtext($1)::bigint)',
      [RESET_SERIALIZATION_LOCK_KEY]
    );
    await databaseClient.query(
      `LOCK TABLE
         bookings, payments, orders, deposit_addresses, deposits_observed,
         payment_webhooks, payment_webhook_errors, blockchain_transactions,
         blockchain_transaction_errors, blockchain_transaction_webhooks,
         azampesa, ticket_deliveries, reminder_deliveries, payment_receipts,
         offline_payment_receipts, payment_review_flags
       IN ACCESS EXCLUSIVE MODE`
    );

    const blockingMoneyCounts = findBlockingMoneyCounts(
      await readUnsettledMoneyCounts(databaseClient)
    );
    if (blockingMoneyCounts) {
      throw new UnsettledMoneyBlocksEventResetError(blockingMoneyCounts);
    }

    await assertSessionLabelIsUnused(databaseClient, normalizedSessionLabel);

    const sessionInsertResult = await databaseClient.query(
      `INSERT INTO archive.event_sessions (session_label)
       VALUES ($1)
       RETURNING id, session_label, archived_at`,
      [normalizedSessionLabel]
    );
    const archivedSession = sessionInsertResult.rows[0];
    const archiveSessionId = archivedSession.id;

    const archivedRowCounts = await archiveAndVerifyAllLiveRows(
      databaseClient,
      archiveSessionId
    );

    const bookingCount = archivedRowCounts.bookings;
    const paymentCount = archivedRowCounts.payments;

    const deletedBookingsResult = await databaseClient.query(
      'DELETE FROM public.bookings'
    );

    // The seat-capacity trigger already decrements on each confirmed booking
    // delete; resetting explicitly makes the new event start from a known zero.
    await databaseClient.query(
      'UPDATE seat_capacity SET confirmed_count = 0 WHERE id = 1'
    );

    await databaseClient.query(
      `UPDATE archive.event_sessions
          SET booking_count = $2, payment_count = $3
        WHERE id = $1`,
      [archiveSessionId, bookingCount, paymentCount]
    );

    await databaseClient.query('COMMIT');

    return {
      archivedSession: {
        id: Number(archivedSession.id),
        sessionLabel: archivedSession.session_label,
        archivedAt: archivedSession.archived_at,
        bookingCount,
        paymentCount,
      },
      archivedRowCounts,
      deletedBookingCount: deletedBookingsResult.rowCount,
    };
  } catch (error) {
    await databaseClient.query('ROLLBACK');
    throw error;
  } finally {
    databaseClient.release();
  }
}

export async function fetchArchivedEventSessionSummaries({
  databasePool = pool,
} = {}) {
  const result = await databasePool.query(
    `SELECT id, session_label, archived_at, booking_count, payment_count
       FROM archive.event_sessions
      ORDER BY archived_at DESC, id DESC`
  );

  return result.rows.map((sessionRow) => ({
    id: Number(sessionRow.id),
    sessionLabel: sessionRow.session_label,
    archivedAt: sessionRow.archived_at,
    bookingCount: Number(sessionRow.booking_count),
    paymentCount: Number(sessionRow.payment_count),
  }));
}

export async function fetchArchivedBookingsForEventSession(
  archiveSessionId,
  { databasePool = pool } = {}
) {
  const result = await databasePool.query(
    `SELECT archived_booking.*,
            archived_payment.status AS payment_status,
            archived_payment.payment_method,
            archived_payment.confirmed_at AS payment_confirmed_at,
            archived_ticket_delivery.sent_at AS ticket_last_sent_at,
            current_referrer.referrer_name
       FROM archive.bookings AS archived_booking
       LEFT JOIN archive.payments AS archived_payment
         ON archived_payment.archive_session_id = archived_booking.archive_session_id
        AND archived_payment.booking_id = (
          SELECT MIN(group_booking.id)
            FROM archive.bookings AS group_booking
           WHERE group_booking.archive_session_id = archived_booking.archive_session_id
             AND group_booking.booking_group_id = archived_booking.booking_group_id
        )
       LEFT JOIN archive.ticket_deliveries AS archived_ticket_delivery
         ON archived_ticket_delivery.booking_id = archived_booking.id
        AND archived_ticket_delivery.archive_session_id = archived_booking.archive_session_id
       LEFT JOIN referrers AS current_referrer
         ON current_referrer.referrer_code = archived_booking.utm_source
      WHERE archived_booking.archive_session_id = $1
      ORDER BY archived_booking.created_at ASC`,
    [archiveSessionId]
  );

  return result.rows;
}

export async function fetchArchivedEventSessionById(
  archiveSessionId,
  { databasePool = pool } = {}
) {
  const result = await databasePool.query(
    `SELECT id, session_label, archived_at, booking_count, payment_count
       FROM archive.event_sessions
      WHERE id = $1`,
    [archiveSessionId]
  );

  const sessionRow = result.rows[0];
  if (!sessionRow) {
    return null;
  }

  return {
    id: Number(sessionRow.id),
    sessionLabel: sessionRow.session_label,
    archivedAt: sessionRow.archived_at,
    bookingCount: Number(sessionRow.booking_count),
    paymentCount: Number(sessionRow.payment_count),
  };
}
