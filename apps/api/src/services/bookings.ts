import { randomInt } from 'node:crypto';

import type { PoolClient } from 'pg';

import {
  FEE_CAP_BPS,
  SERVICE_TIERS,
  passengerCount,
  quote,
  type BookingSummary,
  type PassengerOption,
  type Place,
  type ServiceTierId,
} from '@relay/shared';

import { query, transaction } from '../db/pool.js';
import { conflict } from '../http/errors.js';

/** Base32 without the characters people misread aloud (I, L, O, U, 0, 1). */
const CODE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTVWXYZ';

function referenceCode(): string {
  let out = '';
  for (let i = 0; i < 4; i++) out += CODE_ALPHABET[randomInt(CODE_ALPHABET.length)];
  return `RLY-${out}`;
}

export interface BookingRow {
  id: string;
  reference: string;
  rider_id: string | null;
  driver_id: string | null;
  status: BookingSummary['status'];
  service: string;
  contact_name: string;
  contact_phone: string;
  pickup_query: string;
  pickup_address: string;
  pickup_lat: number;
  pickup_lng: number;
  dropoff_query: string;
  dropoff_address: string;
  dropoff_lat: number;
  dropoff_lng: number;
  scheduled_at: Date;
  passengers: number;
  passengers_label: string;
  notes: string | null;
  distance_km: string;
  duration_min: number;
  routed: boolean;
  fare_cents: number;
  fee_cents: number;
  driver_cents: number;
  fee_bps: number;
  created_at: Date;
}

export function toBookingSummary(row: BookingRow): BookingSummary {
  const service = row.service as ServiceTierId;
  return {
    id: row.id,
    reference: row.reference,
    status: row.status,
    service,
    serviceName: SERVICE_TIERS[service]?.name ?? row.service,
    contactName: row.contact_name,
    contactPhone: row.contact_phone,
    pickup: {
      query: row.pickup_query,
      address: row.pickup_address,
      lat: row.pickup_lat,
      lng: row.pickup_lng,
      source: 'cache',
    } satisfies Place,
    dropoff: {
      query: row.dropoff_query,
      address: row.dropoff_address,
      lat: row.dropoff_lat,
      lng: row.dropoff_lng,
      source: 'cache',
    } satisfies Place,
    scheduledAt: row.scheduled_at.toISOString(),
    passengers: row.passengers,
    passengersLabel: row.passengers_label,
    distanceKm: Number.parseFloat(row.distance_km),
    durationMin: row.duration_min,
    fareCents: row.fare_cents,
    feeCents: row.fee_cents,
    driverCents: row.driver_cents,
    feeBps: row.fee_bps,
    incumbentDriverCents: Math.round((row.fare_cents * 5200) / 10_000),
    sharesEarned: 0,
    createdAt: row.created_at.toISOString(),
  };
}

export interface CreateBookingInput {
  riderId: string | null;
  service: ServiceTierId;
  contactName: string;
  contactPhone: string;
  pickup: Place;
  dropoff: Place;
  scheduledAt: Date;
  passengers: PassengerOption;
  notes?: string | undefined;
  distanceKm: number;
  durationMin: number;
  routed: boolean;
  /** The rider's ownership fee rate. Defaults to the 10% cap. */
  feeBps?: number;
}

/**
 * Create a booking, pricing it server-side.
 *
 * The fare is never taken from the client — the browser's summary is a preview,
 * and this recomputes it from the resolved route so a tampered request cannot
 * book a $0 ride.
 */
export async function createBooking(input: CreateBookingInput): Promise<BookingRow> {
  const priced = quote({
    tier: input.service,
    distanceKm: input.distanceKm,
    durationMin: input.durationMin,
    feeBps: input.feeBps ?? FEE_CAP_BPS,
  });

  // Reference codes are random and short, so a collision is possible. Retry a
  // few times rather than failing the rider's booking.
  for (let attempt = 0; attempt < 5; attempt++) {
    const reference = referenceCode();
    try {
      const { rows } = await query<BookingRow>(
        `INSERT INTO bookings (
           reference, rider_id, status, service,
           contact_name, contact_phone,
           pickup_query, pickup_address, pickup_lat, pickup_lng,
           dropoff_query, dropoff_address, dropoff_lat, dropoff_lng,
           scheduled_at, passengers, passengers_label, notes,
           distance_km, duration_min, routed,
           fare_cents, fee_cents, driver_cents, fee_bps
         ) VALUES (
           $1, $2, 'scheduled', $3,
           $4, $5,
           $6, $7, $8, $9,
           $10, $11, $12, $13,
           $14, $15, $16, $17,
           $18, $19, $20,
           $21, $22, $23, $24
         ) RETURNING *`,
        [
          reference,
          input.riderId,
          input.service,
          input.contactName,
          input.contactPhone,
          input.pickup.query,
          input.pickup.address,
          input.pickup.lat,
          input.pickup.lng,
          input.dropoff.query,
          input.dropoff.address,
          input.dropoff.lat,
          input.dropoff.lng,
          input.scheduledAt,
          passengerCount(input.passengers),
          input.passengers,
          input.notes ?? null,
          priced.distanceKm,
          priced.durationMin,
          input.routed,
          priced.fareCents,
          priced.feeCents,
          priced.driverCents,
          priced.feeBps,
        ],
      );
      const row = rows[0];
      if (row) return row;
    } catch (err) {
      const isDuplicateReference =
        typeof err === 'object' &&
        err !== null &&
        'code' in err &&
        (err as { code?: string }).code === '23505' &&
        String((err as { constraint?: string }).constraint ?? '').includes('reference');
      if (!isDuplicateReference) throw err;
    }
  }

  throw conflict('Could not allocate a booking reference. Please try again.');
}

/** Shares minted per completed trip. */
export const RIDER_SHARES_PER_TRIP = 2;
/** Drivers mint one share per dollar they keep. */
export const DRIVER_SHARES_PER_DOLLAR = 1;

/**
 * Complete a trip: settle the money, mint the shares, and write all of it to
 * the public ledger in one transaction. Either the whole settlement lands or
 * none of it does — a ledger with half a trip in it is worse than no ledger.
 */
export async function completeBooking(
  bookingId: string,
  opts: { client?: PoolClient } = {},
): Promise<void> {
  const run = async (client: PoolClient) => {
    const { rows } = await client.query<BookingRow>(
      `SELECT * FROM bookings WHERE id = $1 FOR UPDATE`,
      [bookingId],
    );
    const booking = rows[0];
    if (!booking) throw new Error(`booking ${bookingId} not found`);
    if (booking.status === 'completed') return;

    await client.query(`UPDATE bookings SET status = 'completed' WHERE id = $1`, [bookingId]);

    const ledger: Array<[string, string | null, number, number | null, string]> = [
      ['fare_charged', booking.rider_id, booking.fare_cents, null, `Fare for ${booking.reference}`],
      ['platform_fee', null, booking.fee_cents, null, `Relay fee (${booking.fee_bps / 100}%)`],
      [
        'driver_payout',
        booking.driver_id,
        booking.driver_cents,
        null,
        `Instant payout for ${booking.reference}`,
      ],
    ];

    const driverShares = booking.driver_id
      ? Math.floor((booking.driver_cents / 100) * DRIVER_SHARES_PER_DOLLAR)
      : 0;

    if (booking.driver_id && driverShares > 0) {
      ledger.push(['shares_minted', booking.driver_id, 0, driverShares, 'Driver contribution']);
    }
    if (booking.rider_id) {
      ledger.push(['shares_minted', booking.rider_id, 0, RIDER_SHARES_PER_TRIP, 'Rider contribution']);
    }

    for (const [kind, userId, amount, units, memo] of ledger) {
      await client.query(
        `INSERT INTO ledger_entries (booking_id, user_id, kind, amount_cents, units, memo)
         VALUES ($1, $2, $3, $4, $5, $6)`,
        [bookingId, userId, kind, amount, units, memo],
      );
    }

    if (booking.driver_id && driverShares > 0) {
      await client.query('UPDATE users SET shares = shares + $2 WHERE id = $1', [
        booking.driver_id,
        driverShares,
      ]);
    }
    if (booking.rider_id) {
      await client.query('UPDATE users SET shares = shares + $2 WHERE id = $1', [
        booking.rider_id,
        RIDER_SHARES_PER_TRIP,
      ]);
    }
  };

  if (opts.client) return run(opts.client);
  return transaction(run);
}

export async function findBookingByReference(reference: string): Promise<BookingRow | null> {
  const { rows } = await query<BookingRow>('SELECT * FROM bookings WHERE reference = $1', [
    reference.toUpperCase(),
  ]);
  return rows[0] ?? null;
}

export async function listBookingsForRider(riderId: string, limit = 50): Promise<BookingRow[]> {
  const { rows } = await query<BookingRow>(
    'SELECT * FROM bookings WHERE rider_id = $1 ORDER BY created_at DESC LIMIT $2',
    [riderId, limit],
  );
  return rows;
}
