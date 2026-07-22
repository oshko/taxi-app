# Relay

**v0.1.0** · [Live](https://relay-orpin-nine.vercel.app) · [Changelog](CHANGELOG.md)

The driver-owned ride network. Relay's fee is **capped at 10%**, so drivers keep up to 90% of every
fare — paid instantly, and written to a public ledger that anyone can audit.

This repository implements the Relay design handoff in `relay Design/`. Phase one is the **marketing
website** (the `Book_A_Taxi` deliverable) on a **real Node + Express + Postgres backend**. The rider
and driver apps come next and reuse the same design system and API.

> **Deployment status.** The site is live on Vercel. The API needs a Postgres database attached
> before `/api` responds — see [Deploying to Vercel](#deploying-to-vercel). Until then the marketing
> pages render from their built-in fallbacks and the forms cannot submit.

---

## Quick start

You need Node 20+ and a running PostgreSQL 14+.

```bash
npm install
```

```bash
cp .env.example .env
```

Generate a real `JWT_SECRET` and put it in `.env`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Create the database, apply migrations, and load demo data:

```bash
createdb relay && npm run db:migrate && npm run db:seed
```

Then run the API and the website together:

```bash
npm run dev
```

- Website → http://localhost:5173
- API → http://localhost:4000/api

Vite proxies `/api` to the API in development, so there is no CORS setup to do locally.

Seeded demo login: `jordan@relay.demo` / `relay1234`.

---

## What's in the box

```
apps/
  api/                Express + Postgres. Auth, bookings, quotes, contact, public ledger.
  web/                Vite + React + React Router. The five marketing pages.
packages/
  shared/             Fare engine, validation schemas, API types. Used by BOTH sides.
  design-system/      The 11 design primitives + the design tokens as CSS.
relay Design/         The original handoff. Reference only — nothing imports from it.
```

### `packages/shared` is the important one

The fare maths and every form rule live here, and **the API and the browser import the same code**.
That means:

- The booking form cannot accept something the server would reject, and vice versa.
- The fare shown in the browser is computed by the same function that prices the row in Postgres.
- The error strings are the ones from the handoff, in one place, tested.

Run its tests with:

```bash
npm test -w @relay/shared
```

---

## The 10% cap is enforced in four places

It is the product promise, so it is not left to a single `if`:

1. `splitFare()` clamps any requested rate to `FEE_CAP_BPS` (1000 bps).
2. The fee is **floored**, not rounded — on an $18.45 fare, rounding half-up would bill $1.85, a
   hair over 10%, so the stray half-cent goes to the driver.
3. The `bookings` table has `CHECK (fee_cents * 10 <= fare_cents)` and
   `CHECK (fee_cents + driver_cents = fare_cents)`. A hand-written `INSERT` with a 50% fee is
   rejected by Postgres.
4. `ledger_entries` has `BEFORE UPDATE` and `BEFORE DELETE` triggers that raise. The ledger is
   append-only — one that can be quietly rewritten proves nothing.

Prices are integer **cents** everywhere. No floats touch money.

---

## Fares

Each tier is a rate card (`base + per-km + per-minute`, with a floor), not a flat price. The design
prototypes showed one price per service, which was really the price of one reference trip — a
7.2 km / 18 minute city ride. The rate cards are tuned so that trip still produces the handoff's
exact headline numbers:

| Tier | Reference fare | Relay fee | Driver keeps |
| --- | --- | --- | --- |
| Relay X | $18.40 | −$1.84 | **$16.56** |
| Comfort | $24.10 | −$2.41 | **$21.69** |
| Relay Green | $19.80 | −$1.98 | **$17.82** |
| Relay XL | $28.00 | −$2.80 | **$25.20** |

Ownership tiers lower the fee further: Contributor 10% → Partner 8% (1,000 shares) → Co-owner 6%
(5,000 shares). Signed-in riders get their rate applied automatically at quote and booking time.

---

## Maps and geocoding

Real, and keyless by default.

| `GEO_PROVIDER` | Geocoding | Routing |
| --- | --- | --- |
| `nominatim` *(default)* | OpenStreetMap Nominatim | OSRM public router |
| `mapbox` | Mapbox Geocoding (needs `MAPBOX_TOKEN`) | Mapbox Directions |
| `local` | Bundled SF gazetteer | Straight line × urban detour factor |

Every lookup is cached in the `geocode_cache` table, as Nominatim's usage policy asks. If a provider
times out or errors, the request falls back to the local gazetteer rather than failing the booking —
a rider should never lose their form to a flaky third party. Responses carry `routed: true/false` so
the UI can say "live route" or "estimated route" honestly.

---

## API

| Method | Path | Auth | Purpose |
| --- | --- | --- | --- |
| `GET` | `/api/health` | — | Liveness + database check |
| `GET` | `/api/services` | — | Tier catalogue with example pricing |
| `GET` | `/api/bookings/quote` | optional | Live fare for a pickup/destination pair |
| `POST` | `/api/bookings` | optional | Book a ride (guests allowed) |
| `GET` | `/api/bookings/:reference` | — | Look up a booking by its `RLY-XXXX` code |
| `GET` | `/api/bookings` | required | The signed-in rider's trip history |
| `POST` | `/api/auth/signup` | — | Create an account |
| `POST` | `/api/auth/login` | — | Exchange credentials for a JWT |
| `GET` | `/api/auth/me` | required | Current user + ownership tier |
| `POST` | `/api/contact` | — | Contact form |
| `GET` | `/api/ledger` | — | **The public ledger.** No auth, by design. |
| `GET` | `/api/ledger/stats` | — | Network totals behind the homepage trust band |

Fares are **never** taken from the client. `POST /api/bookings` re-geocodes, re-routes and re-prices
server-side, so a tampered request cannot book a $0 ride.

Errors are uniform:

```json
{ "error": { "code": "validation_failed", "message": "Please check the form.",
             "fields": { "dropoff": "Destination must differ from pickup." } } }
```

---

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | API + website together |
| `npm run dev:api` / `npm run dev:web` | One at a time |
| `npm run build` | Build every workspace in dependency order |
| `npm run typecheck` | Typecheck every workspace |
| `npm test` | Run all workspace tests |
| `npm run db:migrate` | Apply pending SQL migrations |
| `npm run db:seed` | Load demo drivers, riders and 60 completed trips |
| `npm run db:reset` | Drop and rebuild the schema (refuses in production) |
| `npm run version:set <v>` | Bump every workspace and `VERSION` together |

Migrations are plain numbered `.sql` files in `apps/api/migrations/`, applied in a transaction and
recorded in `schema_migrations`. No ORM, no DSL — the schema is SQL anyone can review.

## Versioning

Every workspace shares one version number, and `packages/shared/src/version.ts` exports it as
`VERSION`. `GET /api/health` reports it, so you can always tell which build is live:

```bash
curl -s https://relay-orpin-nine.vercel.app/api/health
```

Bump everything in one step, then tag:

```bash
npm run version:set 0.2.0
```

```bash
git tag -a v0.2.0 -m "Relay v0.2.0" && git push origin v0.2.0
```

A test asserts the five manifests and `VERSION` agree, so a half-finished bump fails the build
instead of shipping a build that misreports itself. Record what changed in [CHANGELOG.md](CHANGELOG.md).

---

## Deploying to Vercel

One Vercel project serves both halves on the same origin: the Vite build is the static output, and
the whole Express app runs as a single Node Function at `/api`. Same origin means no CORS in
production and no `VITE_API_URL` to configure — the browser just calls `/api/...`, exactly as it
does behind the dev proxy.

- `api/index.mjs` — the Function. It imports the **compiled** `apps/api/dist/app.js` and exports the
  Express app; Vercel invokes it as the request handler. There is no `app.listen()` in this path.
- `vercel.json` — build command, output directory, and two rewrites: `/api/*` to the Function,
  everything else to `index.html` so client-side routes like `/book` resolve. Static assets are
  matched from the filesystem before rewrites, so they are unaffected.

### 1. A database

Vercel Postgres no longer exists — provision Postgres from the **Vercel Marketplace** (Neon is the
straightforward choice) in Project Settings → Storage. It sets `DATABASE_URL` for you. Use the
**pooled** connection string (the host containing `-pooler`).

Any hosted Postgres works; only `DATABASE_URL` matters.

### 2. Environment variables

Set these in Project Settings → Environment Variables:

| Variable | Value |
| --- | --- |
| `DATABASE_URL` | From the Marketplace integration (pooled, with `?sslmode=require`) |
| `JWT_SECRET` | `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `GEO_USER_AGENT` | A real contact, e.g. `Relay/1.0 (you@yourdomain.com)` — Nominatim's policy asks for one |

Everything else has a working default. The API refuses to boot in production with the example
`JWT_SECRET`, and a missing `DATABASE_URL` throws with the reason in the runtime log.

### 3. Deploy

```bash
npx vercel login
```

```bash
npx vercel --prod
```

The CLI uploads the local directory, so this works before anything is pushed to GitHub. To deploy
from git instead, import the repo in the Vercel dashboard — `vercel.json` already carries the build
settings, so there is nothing to configure.

### 4. Migrate the production database

Migrations do **not** run during the build; a build step that mutates a shared database is a bad
default. Run them yourself, once, from your machine:

```bash
npx vercel env pull .env.production.local
```

```bash
DATABASE_URL="$(grep '^DATABASE_URL=' .env.production.local | cut -d= -f2- | tr -d '"')" npm run db:migrate
```

Optionally load the demo drivers, riders and 60 completed trips so the ledger and the homepage
trust band have something real to show — skip this for a genuine production launch:

```bash
DATABASE_URL="..." npm run db:seed
```

### 5. Check it

```bash
curl https://<your-deployment>/api/health
```

`{"ok":true,"database":"up"}` means the Function is wired to Postgres. If that returns 404, the
`/api` rewrite is not matching; if it returns 503, the Function is running but `DATABASE_URL` is
wrong.

### Known limits of the serverless deployment

- **Rate limiting is per-instance.** `apps/api/src/http/rateLimit.ts` keeps counters in memory, so
  with several warm Function instances the effective limit is a multiple of the configured one. Fine
  as a brake on form spam; move to Redis (or Vercel's WAF rate limiting) before relying on it.
- **Connection pool is sized down under Vercel** (3 per instance vs 10 locally) so many concurrent
  instances cannot exhaust the database. Use the provider's pooled connection string.
- **Nominatim and OSRM are shared public services** with usage policies and no uptime guarantee.
  Lookups are cached in `geocode_cache`, and failures fall back to the local gazetteer rather than
  failing a booking, but set `GEO_PROVIDER=mapbox` with a token for real traffic.

## Notes on the recreation

The handoff's `.jsx.txt` files are prototypes, not code to copy; everything here was rebuilt in
TypeScript against the tokens in `relay Design/design_system/`. Deliberate departures:

- **Real routes** (`/`, `/services`, `/about`, `/contact`, `/book`) replace the prototype's
  `go(pageId)` page state, so pages are linkable and the back button works.
- **Responsive behaviour below 1200px** is ours — the comps are desktop-only. Two-column grids
  stack, and the nav wraps to a second row rather than hiding destinations behind a hamburger.
- **Accessibility** the prototypes didn't have: the segmented control and passenger chips are real
  radio groups, icon-only controls have names, inputs are label-associated, errors are announced,
  and submitting an invalid form moves focus to the first bad field.
- **`Button` hover** no longer sticks — the prototype set `filter` on mouse-enter and never cleared
  it, so buttons stayed dimmed after the pointer left.
- **The `inverse` button** gained a hairline border. The handoff pairs it with `primary` on the dark
  hero, where a fully transparent border made it invisible against the background.
- **Live quoting**: the booking summary starts at the tier's reference price and switches to the
  real routed fare once both ends of the trip are entered (debounced 600ms).

## Not built yet

Phase one is the website. Deferred to the rider/driver apps, where they first have something to act
on: live matching and tracking over WebSockets, Stripe payments and instant payouts, and the
in-app map surface. The schema, the ledger, and the ownership/share model already support them —
`completeBooking()` settles a trip, mints shares and writes all of it to the ledger in one
transaction, and the seed script exercises that path 60 times.
