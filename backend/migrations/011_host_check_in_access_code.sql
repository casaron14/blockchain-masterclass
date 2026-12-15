-- One shared host check-in access code, stored hashed. It is not part of the
-- public event configuration: only the admin can set or rotate it, and the
-- host login endpoint only says whether a code exists.

CREATE TABLE IF NOT EXISTS host_check_in_credentials (
  id                  SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  hashed_access_code  TEXT NOT NULL,
  updated_at          TIMESTAMPTZ NOT NULL DEFAULT now()
);
