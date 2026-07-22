# Changelog

All notable changes to Relay are recorded here. The format follows
[Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Every workspace shares one version number. Bump them together:

```bash
npm run version:set 0.2.0
```

A test asserts the manifests and `packages/shared/src/version.ts` agree, so a partial bump fails
rather than shipping a build whose `/api/health` reports the wrong number.

---

## [Unreleased]

Phase two — the rider and driver apps as responsive React web apps on the same design system and
API. Live matching and tracking, payments and instant payouts, and the in-app map surface land with
them, since none of it has anything to act on until those apps exist.

---

## [0.1.0] — 2026-07-21

First release. The `Book_A_Taxi` marketing website, implemented from the Relay design handoff and
backed by a real API rather than the prototype's mock constants.

### Added

**Marketing website** — Home, Services, About, Contact, and the Booking page, on real routes
(`/`, `/services`, `/about`, `/contact`, `/book`) rather than the prototype's client-side page state.

- Booking form with the handoff's validation rules and copy exactly: name, phone (regex), pickup,
  destination (must differ from pickup, case-insensitively), date and time. Errors appear on blur
  once a field is touched, and on submit every field is marked touched.
- Live fare summary that starts at the selected tier's reference price and switches to the real
  routed fare once both ends of the trip are entered, debounced 600 ms.
- Contact form with validation, persisted to Postgres.
- Homepage trust band and ownership tiles read live figures from the ledger, falling back to the
  design's static numbers when the API is unreachable.

**API** (Express + Postgres) — auth, bookings, quotes, contact, and the public ledger.

- Guests can book; a signed-in rider automatically gets their ownership fee discount.
- Fares are never taken from the client. `POST /api/bookings` re-geocodes, re-routes and re-prices
  server-side.
- Real geocoding and routing, keyless by default: OpenStreetMap Nominatim plus the OSRM router, or
  Mapbox with a token. Every lookup is cached in `geocode_cache`; provider failures fall back to a
  bundled San Francisco gazetteer rather than failing a booking.
- JWT auth with bcrypt password hashing. Login responds identically whether or not the account
  exists.
- `GET /api/health` reports the running version and database reachability.

**Shared package** — the fare engine, validation schemas and API types, imported by *both* the
browser and the server. One set of rules, checked on both sides.

**Design system** — the 11 primitives from the handoff ported to TypeScript, plus the design tokens
as CSS custom properties.

**Ownership model** — trips mint shares (riders 2 per trip, drivers 1 per dollar kept). Share
balances move users through Contributor (10%) → Partner (8%) → Co-owner (6%) fee tiers.

**Deployment** — configured for Vercel as a single project: the Vite build as static output and the
whole Express app as one Node Function at `/api`, same origin, so there is no CORS in production.

### Fare model

Each tier is a rate card (`base + per-km + per-minute`, with a floor) rather than the flat price the
prototypes showed. The cards are tuned so the handoff's reference trip — 7.2 km, 18 minutes — still
produces its exact headline numbers: Relay X **$18.40 / −$1.84 / $16.56**, Comfort $24.10, Relay
Green $19.80, Relay XL $28.00.

### The 10% cap

Enforced in four independent places, because it is the product promise rather than a detail:

1. `splitFare()` clamps any requested rate to 1000 bps.
2. The fee is floored, not rounded — on an $18.45 fare, half-up rounding would bill $1.85, a hair
   over 10%, so the stray half-cent goes to the driver.
3. `CHECK (fee_cents * 10 <= fare_cents)` and `CHECK (fee_cents + driver_cents = fare_cents)` on the
   `bookings` table. A hand-written `INSERT` with a 50% fee is rejected by Postgres.
4. `BEFORE UPDATE` and `BEFORE DELETE` triggers on `ledger_entries` raise. The ledger is append-only;
   one that can be quietly rewritten proves nothing.

Money is integer cents throughout. No floats touch a fare.

### Deliberate departures from the handoff

The `.jsx.txt` files are prototypes, not code to copy. Where this implementation differs:

- **Real routes** replace `go(pageId)`, so pages are linkable and the back button works.
- **Responsive behaviour below 1200px** is ours; the comps are desktop-only. Two-column grids stack
  and the nav wraps to a second row rather than hiding destinations behind a hamburger.
- **Accessibility** the prototypes lacked: the segmented control and passenger chips are real radio
  groups, icon-only controls have accessible names, inputs are label-associated, errors are
  announced, and submitting an invalid form moves focus to the first bad field.
- **`Button` hover no longer sticks.** The prototype set `filter` on mouse-enter and never cleared
  it, so buttons stayed dimmed after the pointer left.
- **The `inverse` button gained a hairline border.** The handoff pairs it with `primary` on the dark
  hero, where a transparent border left it invisible against the background.

### Known limits

- Rate limiting is in-memory, so under Vercel the effective limit is per Function instance. Adequate
  as a brake on form spam; move to Redis or the Vercel WAF before relying on it.
- Nominatim and OSRM are shared public services with usage policies and no uptime guarantee. Set
  `GEO_PROVIDER=mapbox` with a token for real traffic.
- Migrations are run deliberately, not during the build — a build step that mutates a shared
  database is a bad default.

[Unreleased]: https://github.com/oshko/taxi-app/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/oshko/taxi-app/releases/tag/v0.1.0
