# Handoff: Relay — Driver-Owned Taxi Platform

## Overview
Relay is a driver-owned ride-hailing platform. Its differentiators: a **fee capped at 10%** (drivers keep up to 90%), **instant payouts**, and a **public ledger** that verifies every fare split, driver/rider identity, ownership shares, and dividends. This package covers three surfaces built on one design system:

1. **Marketing website** — Home, Services, About, Contact, and a **Booking page with form validation** (the Book_A_Taxi assignment deliverable).
2. **Rider mobile app** — book → confirm → match → track → in-trip → receipt/rating, plus Activity, Ownership, Account.
3. **Driver mobile app** — go online → ride request → pickup/dropoff → paid, plus Earnings, Ownership, Account.

Brand name is **Relay** (the trailing dot is always Electric Blue). It is the taxi app.

## About the Design Files
The files in this bundle are **design references created in HTML/React-via-Babel** — prototypes showing the intended look and behavior. They are **not production code to copy directly**. The task is to **recreate these designs in the target codebase's environment** using its established patterns and libraries (a Vite + React app, Next.js, React Native for the mobile apps, etc.). If no codebase exists yet, choose the most appropriate framework — for the website, **Vite + React** or **Next.js**; for the mobile apps, **React Native/Expo**.

The prototypes load React 18 + Babel from CDN and read components from a compiled design-system bundle (`_ds_bundle.js`) exposed on `window.RelayDesignSystem_411177`. In production you would instead build these as real, importable components. All styling is driven by CSS custom properties in `styles.css` — port those tokens first.

## Fidelity
**High-fidelity (hifi).** Final colors, typography, spacing, radii, shadows, and interactions are all specified below and in `styles.css`. Recreate the UI pixel-perfectly using the target codebase's libraries and patterns. Exact numeric values (e.g. input height 52px, card radius 20px) are intentional — do not round to a 4/8px grid.

---

## Design Tokens
Port `styles.css` (which `@import`s the four token files). Key values:

### Colors
- **Electric Blue (primary):** `--blue-500 #2F55FF` (primary), `--blue-600 #1B3EEB` (hover), `--blue-700 #162FBE` (press), `--blue-50 #EEF2FF` (soft). Full ramp 50–900 in `tokens/colors.css`.
- **Cyan (verified / on-chain cue, used sparingly):** `--cyan-500 #14C4E0`, `--cyan-600 #0AA0BC`, `--cyan-50 #E7FBFF`.
- **Green (money / earnings):** `--green-600 #0A9468` (`--money`), `--green-500 #12B981` (`--success`), `--green-50 #E7F8F0` (`--money-bg`).
- **Amber (warning):** `--amber-500 #F59E0B`. **Red (danger):** `--red-500 #E5484D`.
- **Warm neutrals:** `0 #FFFFFF`, `50 #FAF9F6` (page bg), `100 #F3F1EC` (sunken), `200 #E7E4DD` (border-subtle), `300 #D6D2C8` (border-strong), `500 #8A8578` (muted text), `800 #2B2925` (body text), `950 #111110` (ink / inverse bg).
- **Semantic aliases:** `--bg-page`, `--bg-inverse`, `--surface-card`, `--surface-sunken`, `--text-strong/body/muted/inverse`, `--accent`, `--border-subtle/strong`.

### Typography
- **Display** (headings, big numbers, wordmark): **Space Grotesk**, weights 400–700, tracking −0.02 to −0.03em.
- **Body/UI:** **Plus Jakarta Sans**, weights 400–800, body 15px / line-height 1.6.
- **Mono** (fares, ledger rows, IDs — always tabular figures): **JetBrains Mono**.
- Scale (px): 2xs 11, xs 12, sm 13, md 15, lg 17, xl 20, 2xl 24, 3xl 30, 4xl 38, 5xl 48, 6xl 64.
- All three load from Google Fonts (`tokens/fonts.css`). Substitute self-hosted files if licensing requires.

### Spacing / radii / shadows / motion
- Spacing 4px base: 1=4, 2=8, 3=12, 4=16, 5=20, 6=24, 7=32, 8=40, 9=48, 10=64.
- Radii: xs 6, sm 10, md 14 (inputs/buttons), lg 20 (cards), xl 28, 2xl 36 (bottom-sheet top corners), pill 999.
- Shadows: `--shadow-xs/sm/md/lg` (soft, cool-tinted, layered) + `--shadow-accent` (blue glow on primary buttons) + `--shadow-focus` (3px blue ring).
- Motion: durations 120/200/320/500ms; `--ease-out cubic-bezier(0.2,0.8,0.2,1)`, `--ease-spring cubic-bezier(0.34,1.56,0.64,1)`.

---

## Components (design-system primitives)
Recreate these as real components first; every screen composes them. Full props in each `.d.ts`; usage in each `.prompt.md`.

- **Button** — variants `primary | secondary | ghost | inverse | danger`; sizes sm/md/lg (heights 36/46/56); `fullWidth`, `loading`, `leadingIcon`/`trailingIcon`. Primary = blue fill + `--shadow-accent`; press scales to 0.97; hover `brightness(0.94)`.
- **IconButton** — square/circular icon control; variants `solid | soft | ghost | inverse`; sizes 36/44/52; `soft` = white chip + hairline + shadow (map controls).
- **Input** — 52px tall, 1.5px border, label + leading/trailing adornments, hint/error; focus shows 3px blue ring; error turns border red with message below.
- **Switch** — track goes blue with glow when on; knob springs across (`--ease-spring`).
- **SegmentedControl** — pill of 2–4 options with a spring-sliding white indicator on a sunken track; active label goes to strong ink.
- **Card** — `flat` (hairline) | `raised` (soft shadow) | `overlay` (bottom-sheet: 36px top corners, upward shadow). Radius 20px, 1px `--border-subtle`.
- **Badge** — pill; tones `neutral | accent | success | money | warning | danger | verified`; optional dot/icon. `verified` (cyan) = ledger trust cue; `money` (green) = earnings.
- **Tag** — selectable chip; selected inverts to dark ink.
- **Avatar** — circular image/initials; `verified` adds cyan ring + check badge.
- **StatTile** — headline metric; display-font tabular number; `emphasis` = dark inverse hero tile.
- **ListRow** — leading media + title/subtitle + right-aligned value/valueSub + trailing; the workhorse for lists/ledgers/settings.

---

## Screens / Views

### WEBSITE (`ui_kits/website/`) — hifi, desktop 1200px max content width

**Nav** (`Nav.jsx`) — sticky, 72px tall, translucent white + `backdrop-filter: blur(12px)`, bottom hairline. Left: "Relay." wordmark (Space Grotesk 700, 24px). Center: Home / Services / About / Contact (active = sunken pill). Right: primary **Book a ride** button. All links call `go(pageId)`.

**Footer** (`Nav.jsx`) — dark (`--bg-inverse`), 4-column grid (brand blurb + social icons; Product / Company / Support link columns), bottom bar "© 2026 Relay Networks, Inc. · Book_A_Taxi".

**HomePage** (`pages.jsx`)
- **Hero:** dark bg, radial blue glow top-right, faint 64px grid overlay masked to a corner. 2-col grid: left = eyebrow "Ledger-verified rides" (cyan pill), H1 "Fair rides. Drivers keep more." (66px display), 19px muted subcopy, two CTAs (primary "Book a ride", inverse "Explore services"). Right = white booking-teaser Card with pickup/destination fields and a mono fare split (fare $18.40 / fee −$1.84 / driver keeps $16.56).
- **Trust band:** white, 4-col, centered stats — 90% (green) / 10% / 4.9★ / 100%, each with muted label, vertical hairlines between.
- **How it works:** centered header, 3 raised Cards (icon chip + big ghost number + title + copy).
- **Ownership highlight:** dark section, 2-col — copy left, 2×2 grid of emphasis StatTiles right (You keep 90% / Payout Instant / Your shares 1,240 / Dividend $142).
- **Final CTA:** centered "Ready when you are." + two buttons.

**ServicesPage** — dark `PageHead`, then 3-col grid of 6 service Cards (Relay X, Comfort, Green, XL, Airport, Send): icon chip, name + price Badge, description, "Book →" link. Green uses green icon chip. Cards navigate to Booking.

**AboutPage** — `PageHead`; mission 2-col (prose left; 3 flat value Cards right: Driver-first / Radically transparent / Safe by design); dark CTA band.

**ContactPage** — `PageHead`; 2-col: contact details left (email/phone/office/support), form right (name, email, message) with **validation** (name required; email regex; message ≥10 chars) → success state.

**BookingPage** (`BookingPage.jsx`) — **the rubric core.** `PageHead`, then 2-col: form Card (left) + sticky live fare summary (right).
- Fields: **Service** (SegmentedControl: Relay X/Comfort/Green/XL), **Full name**, **Phone**, **Pickup**, **Destination**, **Date**, **Time**, **Passengers** (Tags 1/2/3/4+).
- Live fare summary recomputes from the selected service: fare, 10% fee, driver-keeps (green), plus a "big apps would keep ~52%" comparison note.
- On submit → confirmation Card (checkmark, trip summary, fare split, "Book another"/"Back home").

### RIDER APP (`ui_kits/rider/`) — hifi, iPhone frame 390×800, content max 420px
Login (dark) → tabbed shell (bottom TabBar: Ride / Activity / Ownership / Account).
- **Ride:** WhereTo (map + `overlay` Card, saved places) → Confirm (tier picker + transparent fare split) → Matching (spinner) → Tracking (live car marker, driver card showing rating + ownership stake) → InTrip (encrypted/ledger note) → TripComplete (verified receipt, tip w/ driver keeps 100%, star rating, +2 rider shares).
- **Activity:** trip history Cards with each driver's ownership tier.
- **Ownership:** rider share hero (dark, cyan glow) + earn rows + `NetworkSplit` donut + dividend.
- **Account:** profile + settings ListRows.

### DRIVER APP (`ui_kits/driver/`) — hifi, phone frame 390×800
Tabbed shell (Drive / Earnings / Ownership / Account).
- **Drive:** Home (online/offline Switch + snapshot + pulsing "looking for riders") → RideRequest (countdown, big green "you keep $16.56", pickup/dropoff legs) → OnTrip (navigate pickup → dropoff) → complete → Earnings.
- **Earnings:** emphasis hero stat, Day/Week/Month segmented, weekly bar chart, instant cash-out button, ledger ListRows.
- **Ownership:** share hero + tier ladder (Contributor 10% → Partner 8% → Co-owner 6%) + earn breakdown + `NetworkSplit` + dividend.
- **Account:** profile + vehicle/verification/payout ListRows.

---

## Interactions & Behavior
- **Website routing:** client-side page state (`go(id)` sets page + scrolls to top). For production, map each page id to a real route (`/`, `/services`, `/about`, `/contact`, `/book`).
- **Booking form validation** (`BookingPage.jsx`, recreate exactly):
  - name: required, ≥2 chars.
  - phone: required, matches `/^[+]?[\d\s()-]{7,}$/`.
  - pickup: required.
  - dropoff: required, must differ from pickup (case-insensitive).
  - date, time: required.
  - Errors show on **blur** once touched, and on **submit** all fields are marked touched. Submit succeeds only when no errors → confirmation view.
- **Contact form:** name required; email `/^[^@\s]+@[^@\s]+\.[^@\s]+$/`; message ≥10 chars.
- **Mobile flows** advance on button taps; Matching auto-advances after ~2.2s; tracking/in-trip progress animates a car marker along a fixed polyline.
- **Press/hover:** buttons scale 0.97 on press + darken on hover; icon buttons scale 0.92; segmented indicator and switch knob use the spring easing.

## State Management
- **Website:** `page` (which view), plus per-form `{fields}`, `errors`, `touched`, and a `submitted/sent` flag.
- **Rider:** `authed`, `tab`, `book` sub-state (`idle→confirm→matching→tracking→intrip→complete`), `progress`.
- **Driver:** `online`, `tab`, `drive` sub-state (`home→request→ontrip`), `phase` (`pickup|dropoff`), `progress`.
- No real data fetching — replace mock constants (services, trips, ledger rows) with API calls in production.

## Assets & Iconography
- **Icons: Lucide** (https://lucide.dev), 2px stroke — loaded from CDN in the prototypes; install `lucide-react` in production. Glyphs used incl. `map-pin, navigation, car-front, wallet, zap, badge-check, route, search, locate-fixed, pie-chart, hand-coins, scale, shield-check`.
- **No emoji.** Verification is the cyan `badge-check` glyph, never ✅.
- **Logo:** none — the brand renders as the "Relay." type wordmark (Space Grotesk 700, blue dot). Do not invent a mark.
- **Maps:** the map backdrop is a **stylized illustration** (`MapCanvas.jsx`), not a real map SDK. For production, swap in Mapbox/Google Maps and keep the `--map-*` tint tokens.
- **Fonts:** Space Grotesk, Plus Jakarta Sans, JetBrains Mono (Google Fonts).

## Files
Design-system foundation:
- `styles.css` + `tokens/{fonts,colors,typography,spacing}.css` — port these tokens first.
- `components/forms/` and `components/display/` — the 11 primitives (`.jsx` + `.d.ts` + `.prompt.md` each).

Website (rubric deliverable):
- `ui_kits/website/{index.html, site.jsx, Nav.jsx, pages.jsx, BookingPage.jsx, README.md}`

Rider app:
- `ui_kits/rider/{index.html, app.jsx, RiderScreens.jsx, RiderTripEnd.jsx, RiderMore.jsx, MapCanvas.jsx, journey.html, README.md}`

Driver app:
- `ui_kits/driver/{index.html, app.jsx, DriverScreens.jsx, DriverMore.jsx, journey.html, README.md}`

Reference/specimens:
- `guidelines/*.html` — foundation cards. `slides/*.html` — investor deck. `readme.md` — full brand guide.
