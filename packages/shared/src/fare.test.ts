import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { VERSION } from './version.js';

import {
  FEE_CAP_BPS,
  formatCents,
  incumbentDriverTake,
  splitFare,
  tierForShares,
} from './money.js';
import { BOOKABLE_TIER_IDS, quote, REFERENCE_TRIP, referenceQuote } from './services.js';
import { estimateRoute, haversineKm } from './geo.js';
import { bookingSchema, contactSchema, validate } from './validation.js';

test('the fee is capped at 10% even if a caller asks for more', () => {
  const greedy = splitFare(10_000, 5000);
  assert.equal(greedy.feeBps, FEE_CAP_BPS);
  assert.equal(greedy.feeCents, 1000);
  assert.equal(greedy.driverCents, 9000);
});

test('ownership discounts lower the fee but never raise it', () => {
  assert.equal(splitFare(10_000, 600).feeCents, 600);
  assert.equal(splitFare(10_000, 0).feeCents, 0);
  assert.equal(splitFare(10_000, -100).feeBps, 0);
});

test('fee and driver take always sum to the fare, at every rounding edge', () => {
  for (let fare = 0; fare <= 5000; fare++) {
    const s = splitFare(fare);
    assert.equal(s.feeCents + s.driverCents, fare, `split broke at ${fare}c`);
    // The cap is absolute: 10% of the fare, never a cent more, at any value.
    // This is the same invariant the bookings table enforces as a CHECK.
    assert.ok(s.feeCents * 10 <= fare, `fee exceeded the 10% cap at ${fare}c`);
  }
});

test('rounding on a half-cent fee favours the driver, not Relay', () => {
  // $18.45 × 10% = $1.845. Rounding up would breach the cap.
  const s = splitFare(1845);
  assert.equal(s.feeCents, 184);
  assert.equal(s.driverCents, 1661);
  assert.ok(s.feeCents * 10 <= 1845);
});

test('the reference trip reproduces the headline numbers from the design', () => {
  const q = referenceQuote('relay_x');
  assert.equal(q.fareCents, 1840, 'Relay X reference fare should be $18.40');
  assert.equal(q.feeCents, 184, 'fee should be $1.84');
  assert.equal(q.driverCents, 1656, 'driver should keep $16.56');
  assert.equal(formatCents(q.driverCents), '$16.56');
});

test('every bookable tier prices the reference trip as the design specifies', () => {
  const expected: Record<string, number> = {
    relay_x: 1840,
    comfort: 2410,
    green: 1980,
    xl: 2800,
  };
  for (const id of BOOKABLE_TIER_IDS) {
    assert.equal(referenceQuote(id).fareCents, expected[id], `${id} priced wrong`);
  }
});

test('short trips fall back to the tier minimum', () => {
  const q = quote({ tier: 'xl', distanceKm: 0.3, durationMin: 2 });
  assert.ok(q.minimumApplied);
  assert.equal(q.fareCents, 1800);
});

test('a driver keeps meaningfully more than on an incumbent platform', () => {
  const q = referenceQuote('relay_x');
  assert.equal(incumbentDriverTake(q.fareCents), 957);
  assert.ok(q.driverCents > q.incumbentDriverCents);
});

test('share thresholds map to the right ownership tier', () => {
  assert.equal(tierForShares(0), 'contributor');
  assert.equal(tierForShares(999), 'contributor');
  assert.equal(tierForShares(1000), 'partner');
  assert.equal(tierForShares(4999), 'partner');
  assert.equal(tierForShares(5000), 'co_owner');
});

test('haversine and route estimation are sane over a known city pair', () => {
  // Ferry Building → Oracle Park, San Francisco. ~2 km straight line.
  const straight = haversineKm({ lat: 37.7955, lng: -122.3937 }, { lat: 37.7786, lng: -122.3893 });
  assert.ok(straight > 1.7 && straight < 2.1, `unexpected distance ${straight}`);

  const route = estimateRoute({ lat: 37.7955, lng: -122.3937 }, { lat: 37.7786, lng: -122.3893 });
  assert.ok(route.distanceKm > straight, 'a road route is never shorter than the crow flies');
  assert.ok(route.durationMin >= 1);
  assert.equal(route.routed, false);
});

const validBooking = {
  service: 'relay_x',
  name: 'Jordan Lee',
  phone: '(555) 012-3456',
  pickup: '123 Main St',
  dropoff: 'SFO Airport, Terminal 2',
  date: '2026-08-01',
  time: '09:30',
  passengers: '2',
};

test('a well-formed booking passes', () => {
  const r = validate(bookingSchema, validBooking);
  assert.equal(r.ok, true);
});

test('booking validation reproduces the handoff rules and copy', () => {
  const cases: Array<[Partial<typeof validBooking>, string, string]> = [
    [{ name: '' }, 'name', 'Please enter your full name.'],
    [{ name: 'J' }, 'name', 'Name looks too short.'],
    [{ phone: '' }, 'phone', 'A phone number is required.'],
    [{ phone: 'call me' }, 'phone', 'Enter a valid phone number.'],
    [{ pickup: '' }, 'pickup', 'Where should we pick you up?'],
    [{ dropoff: '' }, 'dropoff', 'Where are you going?'],
    [{ date: '' }, 'date', 'Pick a date.'],
    [{ time: '' }, 'time', 'Pick a time.'],
  ];
  for (const [patch, field, message] of cases) {
    const r = validate(bookingSchema, { ...validBooking, ...patch });
    assert.equal(r.ok, false, `${field} should have failed`);
    if (!r.ok) assert.equal(r.errors[field], message);
  }
});

test('destination must differ from pickup, case-insensitively', () => {
  const r = validate(bookingSchema, {
    ...validBooking,
    pickup: '123 Main St',
    dropoff: '  123 MAIN ST ',
  });
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.errors.dropoff, 'Destination must differ from pickup.');
});

test('an empty pickup does not also trigger the "must differ" rule', () => {
  const r = validate(bookingSchema, { ...validBooking, pickup: '', dropoff: '' });
  assert.equal(r.ok, false);
  if (!r.ok) assert.equal(r.errors.dropoff, 'Where are you going?');
});

test('contact form rules match the handoff', () => {
  const r = validate(contactSchema, { name: '', email: 'nope', message: 'short' });
  assert.equal(r.ok, false);
  if (!r.ok) {
    assert.equal(r.errors.name, 'Please enter your name.');
    assert.equal(r.errors.email, 'Enter a valid email address.');
    assert.equal(r.errors.message, 'Tell us a little more (10+ characters).');
  }
});

test('VERSION matches every workspace manifest', () => {
  // `npm run version:set` updates all of these together. If someone edits one
  // by hand, this fails rather than letting /api/health report a stale build.
  const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
  const manifests = [
    'package.json',
    'packages/shared/package.json',
    'packages/design-system/package.json',
    'apps/api/package.json',
    'apps/web/package.json',
  ];

  for (const rel of manifests) {
    const pkg = JSON.parse(readFileSync(path.join(root, rel), 'utf8')) as { version: string };
    assert.equal(pkg.version, VERSION, `${rel} is ${pkg.version} but VERSION is ${VERSION}`);
  }
});

test('the reference trip constants stay in sync with the quote engine', () => {
  const q = quote({ tier: 'relay_x', ...REFERENCE_TRIP });
  assert.equal(q.distanceKm, REFERENCE_TRIP.distanceKm);
  assert.equal(q.durationMin, REFERENCE_TRIP.durationMin);
});
