-- Attendance is recorded by the host scanning the ticket on the admin check-in
-- page. The first scan wins; later scans only read the stored timestamp.

ALTER TABLE bookings
  ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMPTZ;

ALTER TABLE archive.bookings
  ADD COLUMN IF NOT EXISTS checked_in_at TIMESTAMPTZ;
