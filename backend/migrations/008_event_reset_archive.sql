-- Previous-event archive and reset support.
--
-- The admin "start next event" action copies every attendee and payment row of
-- the current event into the archive schema, then deletes the live rows. The
-- archive keeps everything the operator needs to look up or export a past
-- event; nothing is lost when the live tables are cleared.
--
-- The treasury ledger (sweeps, treasury_ledger) deliberately stays live: it is
-- the running record of funds already collected, so clearing it would make the
-- next reconciliation compare the treasury wallet against an empty ledger.
-- Their order_id becomes nullable and ON DELETE SET NULL instead of cascading.

CREATE SCHEMA IF NOT EXISTS archive;

CREATE TABLE IF NOT EXISTS archive.event_sessions (
  id             BIGSERIAL PRIMARY KEY,
  session_label  TEXT NOT NULL UNIQUE,
  archived_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  booking_count  INTEGER NOT NULL DEFAULT 0,
  payment_count  INTEGER NOT NULL DEFAULT 0,

  CONSTRAINT event_sessions_label_not_blank_chk CHECK (btrim(session_label) <> '')
);

CREATE INDEX IF NOT EXISTS idx_event_sessions_archived_at
  ON archive.event_sessions (archived_at DESC);

-- Archive tables keep the source columns but no primary key, unique or foreign
-- key: an archived id must never collide with a future event's rows, and the
-- archive must survive after the live parents are deleted.
--
-- shortcut: LIKE copies the columns present when this migration runs. A column
-- added to a live table later is not archived until this file's table list is
-- extended in a new migration.
CREATE TABLE IF NOT EXISTS archive.bookings (LIKE public.bookings);
CREATE TABLE IF NOT EXISTS archive.payments (LIKE public.payments);
CREATE TABLE IF NOT EXISTS archive.orders (LIKE public.orders);
CREATE TABLE IF NOT EXISTS archive.deposit_addresses (LIKE public.deposit_addresses);
CREATE TABLE IF NOT EXISTS archive.deposits_observed (LIKE public.deposits_observed);
CREATE TABLE IF NOT EXISTS archive.payment_webhooks (LIKE public.payment_webhooks);
CREATE TABLE IF NOT EXISTS archive.payment_webhook_errors (LIKE public.payment_webhook_errors);
CREATE TABLE IF NOT EXISTS archive.blockchain_transactions (LIKE public.blockchain_transactions);
CREATE TABLE IF NOT EXISTS archive.blockchain_transaction_errors (LIKE public.blockchain_transaction_errors);
CREATE TABLE IF NOT EXISTS archive.blockchain_transaction_webhooks (LIKE public.blockchain_transaction_webhooks);
CREATE TABLE IF NOT EXISTS archive.azampesa (LIKE public.azampesa);
CREATE TABLE IF NOT EXISTS archive.ticket_deliveries (LIKE public.ticket_deliveries);
CREATE TABLE IF NOT EXISTS archive.reminder_deliveries (LIKE public.reminder_deliveries);
CREATE TABLE IF NOT EXISTS archive.payment_receipts (LIKE public.payment_receipts);
CREATE TABLE IF NOT EXISTS archive.offline_payment_receipts (LIKE public.offline_payment_receipts);
CREATE TABLE IF NOT EXISTS archive.payment_review_flags (LIKE public.payment_review_flags);

ALTER TABLE archive.bookings
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.payments
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.orders
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.deposit_addresses
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.deposits_observed
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.payment_webhooks
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.payment_webhook_errors
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.blockchain_transactions
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.blockchain_transaction_errors
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.blockchain_transaction_webhooks
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.azampesa
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.ticket_deliveries
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.reminder_deliveries
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.payment_receipts
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.offline_payment_receipts
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;
ALTER TABLE archive.payment_review_flags
  ADD COLUMN IF NOT EXISTS archive_session_id BIGINT
    REFERENCES archive.event_sessions (id) ON DELETE CASCADE;

CREATE INDEX IF NOT EXISTS idx_archive_bookings_session
  ON archive.bookings (archive_session_id);
CREATE INDEX IF NOT EXISTS idx_archive_payments_session
  ON archive.payments (archive_session_id);

-- Keep the treasury ledger after its orders are deleted.
ALTER TABLE sweeps ALTER COLUMN order_id DROP NOT NULL;
ALTER TABLE sweeps DROP CONSTRAINT IF EXISTS sweeps_order_id_fkey;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'sweeps_order_id_fkey'
  ) THEN
    ALTER TABLE sweeps
      ADD CONSTRAINT sweeps_order_id_fkey
      FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE SET NULL;
  END IF;
END $$;

ALTER TABLE treasury_ledger ALTER COLUMN order_id DROP NOT NULL;
ALTER TABLE treasury_ledger DROP CONSTRAINT IF EXISTS treasury_ledger_order_id_fkey;

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint WHERE conname = 'treasury_ledger_order_id_fkey'
  ) THEN
    ALTER TABLE treasury_ledger
      ADD CONSTRAINT treasury_ledger_order_id_fkey
      FOREIGN KEY (order_id) REFERENCES orders (id) ON DELETE SET NULL;
  END IF;
END $$;
