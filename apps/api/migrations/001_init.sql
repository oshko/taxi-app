-- Relay — initial schema.
--
-- Conventions:
--   · Money is BIGINT cents. Never floats, never NUMERIC-as-dollars.
--   · Fee rates are basis points (1000 = 10%), so the cap is exact.
--   · Timestamps are TIMESTAMPTZ, always UTC.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- ── Identity ────────────────────────────────────────────────────────────────

CREATE TYPE user_role AS ENUM ('rider', 'driver', 'admin');

CREATE TABLE users (
  id            UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email         TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  full_name     TEXT NOT NULL,
  phone         TEXT,
  role          user_role NOT NULL DEFAULT 'rider',
  -- Ownership shares are minted by contributing to the network. More shares
  -- means a lower fee; the tier is derived, never stored.
  shares        INTEGER NOT NULL DEFAULT 0 CHECK (shares >= 0),
  verified      BOOLEAN NOT NULL DEFAULT FALSE,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- Emails are case-insensitively unique. Stored lowercased on write, but the
-- index enforces it regardless of who writes.
CREATE UNIQUE INDEX users_email_key ON users (lower(email));

CREATE TABLE driver_profiles (
  user_id        UUID PRIMARY KEY REFERENCES users (id) ON DELETE CASCADE,
  vehicle_make   TEXT NOT NULL,
  vehicle_model  TEXT NOT NULL,
  vehicle_year   SMALLINT,
  plate          TEXT NOT NULL,
  -- Which tiers this driver can serve, e.g. {relay_x,green}.
  services       TEXT[] NOT NULL DEFAULT '{relay_x}',
  rating_sum     INTEGER NOT NULL DEFAULT 0,
  rating_count   INTEGER NOT NULL DEFAULT 0,
  is_online      BOOLEAN NOT NULL DEFAULT FALSE,
  last_lat       DOUBLE PRECISION,
  last_lng       DOUBLE PRECISION,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── Trips ───────────────────────────────────────────────────────────────────

CREATE TYPE booking_status AS ENUM (
  'requested', 'scheduled', 'matching', 'assigned', 'in_progress', 'completed', 'cancelled'
);

CREATE TABLE bookings (
  id                UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  -- Quotable short code shown on receipts, e.g. RLY-8F2K.
  reference         TEXT NOT NULL UNIQUE,
  -- NULL for guest bookings made from the marketing site.
  rider_id          UUID REFERENCES users (id) ON DELETE SET NULL,
  driver_id         UUID REFERENCES users (id) ON DELETE SET NULL,
  status            booking_status NOT NULL DEFAULT 'requested',
  service           TEXT NOT NULL,

  contact_name      TEXT NOT NULL,
  contact_phone     TEXT NOT NULL,

  pickup_query      TEXT NOT NULL,
  pickup_address    TEXT NOT NULL,
  pickup_lat        DOUBLE PRECISION NOT NULL,
  pickup_lng        DOUBLE PRECISION NOT NULL,

  dropoff_query     TEXT NOT NULL,
  dropoff_address   TEXT NOT NULL,
  dropoff_lat       DOUBLE PRECISION NOT NULL,
  dropoff_lng       DOUBLE PRECISION NOT NULL,

  scheduled_at      TIMESTAMPTZ NOT NULL,
  passengers        SMALLINT NOT NULL CHECK (passengers BETWEEN 1 AND 6),
  passengers_label  TEXT NOT NULL,
  notes             TEXT,

  distance_km       NUMERIC(8, 2) NOT NULL CHECK (distance_km >= 0),
  duration_min      INTEGER NOT NULL CHECK (duration_min >= 0),
  -- True when a routing engine produced the distance, false when estimated.
  routed            BOOLEAN NOT NULL DEFAULT FALSE,

  fare_cents        BIGINT NOT NULL CHECK (fare_cents >= 0),
  fee_cents         BIGINT NOT NULL CHECK (fee_cents >= 0),
  driver_cents      BIGINT NOT NULL CHECK (driver_cents >= 0),
  fee_bps           INTEGER NOT NULL CHECK (fee_bps BETWEEN 0 AND 1000),

  created_at        TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at        TIMESTAMPTZ NOT NULL DEFAULT now(),

  -- The 10% promise, enforced by the database rather than by convention.
  CONSTRAINT fare_splits_exactly CHECK (fee_cents + driver_cents = fare_cents),
  CONSTRAINT fee_never_exceeds_cap CHECK (fee_cents * 10 <= fare_cents)
);

CREATE INDEX bookings_rider_idx ON bookings (rider_id, created_at DESC);
CREATE INDEX bookings_driver_idx ON bookings (driver_id, created_at DESC);
CREATE INDEX bookings_status_idx ON bookings (status, scheduled_at);

-- ── The public ledger ───────────────────────────────────────────────────────
-- Append-only. Every fare split, payout and minted share is written here, and
-- the whole table is readable without authentication. That is the product.

CREATE TYPE ledger_kind AS ENUM (
  'fare_charged', 'platform_fee', 'driver_payout', 'shares_minted', 'dividend'
);

CREATE TABLE ledger_entries (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  booking_id   UUID REFERENCES bookings (id) ON DELETE CASCADE,
  user_id      UUID REFERENCES users (id) ON DELETE SET NULL,
  kind         ledger_kind NOT NULL,
  amount_cents BIGINT NOT NULL,
  -- Share counts for 'shares_minted'; NULL for money rows.
  units        INTEGER,
  memo         TEXT NOT NULL DEFAULT '',
  created_at   TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX ledger_booking_idx ON ledger_entries (booking_id);
CREATE INDEX ledger_created_idx ON ledger_entries (created_at DESC);

-- Nothing may update or delete a ledger row. An append-only log that can be
-- quietly rewritten proves nothing.
CREATE OR REPLACE FUNCTION ledger_is_append_only() RETURNS TRIGGER AS $$
BEGIN
  RAISE EXCEPTION 'ledger_entries is append-only (attempted %)', TG_OP;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER ledger_no_update BEFORE UPDATE ON ledger_entries
  FOR EACH ROW EXECUTE FUNCTION ledger_is_append_only();
CREATE TRIGGER ledger_no_delete BEFORE DELETE ON ledger_entries
  FOR EACH ROW EXECUTE FUNCTION ledger_is_append_only();

-- ── Support ─────────────────────────────────────────────────────────────────

CREATE TABLE contact_messages (
  id         UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name       TEXT NOT NULL,
  email      TEXT NOT NULL,
  message    TEXT NOT NULL,
  handled    BOOLEAN NOT NULL DEFAULT FALSE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX contact_created_idx ON contact_messages (created_at DESC);

-- ── Geocoding cache ─────────────────────────────────────────────────────────
-- Nominatim asks callers not to hammer it. Cache every lookup by normalised
-- query so a repeated address never leaves the building twice.

CREATE TABLE geocode_cache (
  query_norm TEXT PRIMARY KEY,
  address    TEXT NOT NULL,
  lat        DOUBLE PRECISION NOT NULL,
  lng        DOUBLE PRECISION NOT NULL,
  provider   TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

-- ── updated_at maintenance ──────────────────────────────────────────────────

CREATE OR REPLACE FUNCTION touch_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER users_touch BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
CREATE TRIGGER bookings_touch BEFORE UPDATE ON bookings
  FOR EACH ROW EXECUTE FUNCTION touch_updated_at();
