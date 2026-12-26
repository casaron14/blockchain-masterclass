-- Multi-ticket bookings: each ticket is its own bookings row with its own
-- reference, and tickets bought in one checkout share booking_group_id so
-- capacity, status changes and the single combined payment stay group-wide.

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS booking_group_id UUID NOT NULL DEFAULT gen_random_uuid();

CREATE INDEX IF NOT EXISTS idx_bookings_booking_group_id
  ON bookings (booking_group_id);

-- The archive copy must carry the grouping column or event reset fails when
-- copying live rows whose column is missing on the archive table.
ALTER TABLE archive.bookings
  ADD COLUMN IF NOT EXISTS booking_group_id UUID NOT NULL DEFAULT gen_random_uuid();
