import { BOOKABLE_TIER_IDS, estimateRoute, type ServiceTierId } from '@relay/shared';

import { closePool, query, transaction } from './pool.js';
import { localGeocode } from '../services/gazetteer.js';
import { completeBooking, createBooking } from '../services/bookings.js';
import { createUser, feeBpsFor, findUserByEmail } from '../services/users.js';
import { env } from '../env.js';

/**
 * Demo data: enough completed, ledgered trips that the network stats and the
 * public ledger have something true to show. Geocoding runs against the local
 * gazetteer so seeding never depends on the network.
 *
 * Safe to re-run: it bails if riders already exist.
 */

const DEMO_PASSWORD = 'relay1234';

const DRIVERS = [
  { name: 'Amara Okafor', email: 'amara@relay.demo', make: 'Toyota', model: 'Prius', year: 2022, plate: '8ZKT492', services: ['relay_x', 'green'] },
  { name: 'Diego Marquez', email: 'diego@relay.demo', make: 'Tesla', model: 'Model 3', year: 2023, plate: '9WMR118', services: ['relay_x', 'green', 'comfort'] },
  { name: 'Priya Raman', email: 'priya@relay.demo', make: 'Honda', model: 'Accord', year: 2021, plate: '7BQL350', services: ['relay_x', 'comfort'] },
  { name: 'Sam Whitfield', email: 'sam@relay.demo', make: 'Chevrolet', model: 'Suburban', year: 2020, plate: '5JND773', services: ['xl', 'comfort'] },
  { name: 'Lena Fischer', email: 'lena@relay.demo', make: 'Hyundai', model: 'Ioniq 5', year: 2024, plate: '4XPV206', services: ['green', 'relay_x'] },
  { name: 'Tomas Nowak', email: 'tomas@relay.demo', make: 'Kia', model: 'Carnival', year: 2022, plate: '2FHD918', services: ['xl', 'relay_x'] },
];

const RIDERS = [
  { name: 'Jordan Lee', email: 'jordan@relay.demo', phone: '(555) 012-3456' },
  { name: 'Mei Tanaka', email: 'mei@relay.demo', phone: '(555) 088-2210' },
  { name: 'Ade Balogun', email: 'ade@relay.demo', phone: '(555) 447-9013' },
];

const ROUTES: Array<[string, string]> = [
  ['Ferry Building', 'SFO Airport'],
  ['Union Square', 'Golden Gate Park'],
  ['Mission District', 'Salesforce Tower'],
  ['Chinatown', "Fisherman's Wharf"],
  ['Oracle Park', 'Nob Hill'],
  ['Caltrain Station', 'Presidio'],
  ['The Castro', 'SoMa'],
  ['Haight-Ashbury', 'UCSF Mission Bay'],
  ['500 Market St', 'Oakland'],
  ['Berkeley', 'SFO Airport'],
];

/** Deterministic PRNG so re-seeding a fresh database gives the same demo. */
function mulberry32(seed: number) {
  return () => {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T>(rng: () => number, arr: readonly T[]): T => arr[Math.floor(rng() * arr.length)]!;

async function seed(): Promise<void> {
  if (env.NODE_ENV === 'production') {
    console.error('Refusing to seed demo data in production.');
    process.exit(1);
  }

  if (await findUserByEmail(RIDERS[0]!.email)) {
    console.log('[seed] demo data already present — run `npm run db:reset` first to rebuild');
    return;
  }

  const rng = mulberry32(20260721);

  console.log('[seed] creating drivers');
  const driverIds: string[] = [];
  for (const d of DRIVERS) {
    const user = await createUser({
      email: d.email,
      password: DEMO_PASSWORD,
      fullName: d.name,
      phone: null,
      role: 'driver',
    });
    driverIds.push(user.id);

    // Ratings between 4.7 and 5.0 across 40–200 trips.
    const count = 40 + Math.floor(rng() * 160);
    const avg = 4.7 + rng() * 0.3;
    await query(
      `INSERT INTO driver_profiles
         (user_id, vehicle_make, vehicle_model, vehicle_year, plate, services,
          rating_sum, rating_count, is_online, last_lat, last_lng)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11)`,
      [
        user.id,
        d.make,
        d.model,
        d.year,
        d.plate,
        d.services,
        Math.round(avg * count),
        count,
        rng() > 0.4,
        37.75 + rng() * 0.05,
        -122.45 + rng() * 0.08,
      ],
    );
    await query('UPDATE users SET verified = TRUE WHERE id = $1', [user.id]);
  }

  console.log('[seed] creating riders');
  const riderIds: string[] = [];
  for (const r of RIDERS) {
    const user = await createUser({
      email: r.email,
      password: DEMO_PASSWORD,
      fullName: r.name,
      phone: r.phone,
      role: 'rider',
    });
    riderIds.push(user.id);
  }

  console.log('[seed] booking and completing 60 trips');
  const now = Date.now();
  for (let i = 0; i < 60; i++) {
    const [from, to] = pick(rng, ROUTES);
    const pickupHit = localGeocode(from);
    const dropoffHit = localGeocode(to);
    const leg = estimateRoute(pickupHit, dropoffHit);

    const riderIdx = Math.floor(rng() * riderIds.length);
    const riderId = riderIds[riderIdx]!;
    const rider = RIDERS[riderIdx]!;
    const driverId = pick(rng, driverIds);
    const service = pick(rng, BOOKABLE_TIER_IDS) as ServiceTierId;

    // Spread across the last 30 days.
    const scheduledAt = new Date(now - Math.floor(rng() * 30 * 86_400_000));

    const { rows } = await query<{ shares: number }>('SELECT shares FROM users WHERE id = $1', [
      riderId,
    ]);

    const booking = await createBooking({
      riderId,
      service,
      contactName: rider.name,
      contactPhone: rider.phone,
      pickup: { ...pickupHit, query: from, source: 'local' },
      dropoff: { ...dropoffHit, query: to, source: 'local' },
      scheduledAt,
      passengers: pick(rng, ['1', '1', '2', '2', '3', '4+'] as const),
      distanceKm: leg.distanceKm,
      durationMin: leg.durationMin,
      routed: false,
      feeBps: feeBpsFor(rows[0]?.shares ?? 0),
    });

    await transaction(async (client) => {
      await client.query('UPDATE bookings SET driver_id = $2 WHERE id = $1', [
        booking.id,
        driverId,
      ]);
      await completeBooking(booking.id, { client });
      await client.query('UPDATE bookings SET created_at = $2 WHERE id = $1', [
        booking.id,
        scheduledAt,
      ]);
    });
  }

  console.log('[seed] adding a few contact messages');
  await query(
    `INSERT INTO contact_messages (name, email, message) VALUES
       ($1,$2,$3), ($4,$5,$6)`,
    [
      'Rosa Delgado',
      'rosa@example.com',
      'I drive nights in the Mission — how do I get onto the platform?',
      'Ken Abara',
      'ken@example.com',
      'Do ownership shares transfer if I stop driving for a few months?',
    ],
  );

  const stats = await query<{ trips: string; fares: number; driver: number; fee: number }>(
    `SELECT count(*)::text AS trips, sum(fare_cents) AS fares,
            sum(driver_cents) AS driver, sum(fee_cents) AS fee
       FROM bookings WHERE status = 'completed'`,
  );
  const s = stats.rows[0]!;
  const pct = ((s.driver / s.fares) * 100).toFixed(1);
  console.log(
    `\n[seed] done — ${s.trips} trips, $${(s.fares / 100).toFixed(2)} in fares, ` +
      `drivers kept $${(s.driver / 100).toFixed(2)} (${pct}%)`,
  );
  console.log(`[seed] demo logins: ${RIDERS[0]!.email} / ${DEMO_PASSWORD}\n`);
}

seed()
  .then(() => closePool())
  .catch((err: unknown) => {
    console.error(err);
    void closePool().finally(() => process.exit(1));
  });
