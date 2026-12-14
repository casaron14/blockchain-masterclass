-- Capture the effective event configuration on each booking so a ticket that is
-- re-downloaded after the admin moves the event to another venue/date still
-- shows the event the attendee actually paid for.

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS event_configuration_snapshot JSONB;

-- The archive copies live rows by explicit column list, so the archived table
-- must expose the same column.
ALTER TABLE archive.bookings
  ADD COLUMN IF NOT EXISTS event_configuration_snapshot JSONB;
