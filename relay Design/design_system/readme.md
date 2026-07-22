# Relay Design System

**Relay — the driver-owned ride network.** A design system for a ride-hailing product built on one idea: pay drivers first, and prove it. Relay caps its platform fee at **10%** (vs the ~45–50% effective take-rate riders and drivers see on incumbents), pays drivers instantly, and records every fare split on a public ledger. The crypto/ledger layer is **infrastructure, not decoration** — the product feels like a clean, modern ride app; the ledger only ever surfaces as quiet "verified" trust cues.

> **Working name.** "Relay" is a placeholder brand chosen to found this system (it reads as *network + motion + a fair hand-off*). Rename freely — it lives only as a type wordmark; there is no bespoke logo yet (see Iconography).

## Sources
- **GitHub:** `oshko/taxi-app` (https://github.com/oshko/taxi-app) — provided as the starting codebase. **It is currently an empty repository** (no commits), so nothing could be derived from it. Explore it if/when it fills up.
- **Brief:** the "Book_A_Taxi" Unit 5 assignment (front-end starter for a taxi booking app) plus the founder's product vision — a driver-fair, ledger-verified, distributed ride network. This vision, not the placeholder assignment, drove the brand.
- Everything here is an **original from-scratch brand** built to that vision.

---

## Content fundamentals
How Relay writes.

- **Voice:** plain, confident, driver-first. We explain money in human terms.
- **"You," not "the user."** Rider- and driver-facing copy is second person: "Where to?", "You keep $16.56", "You're offline."
- **Money is concrete and honest.** Say **"you keep $16.56"**, never "net earnings" or "estimated payout." Always show the split (Fare → 10% fee → driver keeps). Transparency *is* the brand.
- **Casing:** sentence case everywhere — buttons ("Go online", "Confirm Relay X"), headings, labels. The only all-caps is the small eyebrow/label style (tracked +0.08em).
- **Numbers lead.** Fares, earnings, ratings, and percentages are set in the display font with tabular figures — they're the hero of most screens.
- **Trust is quiet.** "Verified", "Ledger on", "Paid instantly" appear as small cyan/green badges. Never say "blockchain", "web3", or "token" in rider-facing copy; never a coin logo.
- **No hype, no emoji.** Confident and calm. "Fair fares. Drivers keep more." beats "🚀 Revolutionizing rides!"
- **Ownership is contribution, not currency.** The driver-owned promise is literal: **every trip mints shares**, and contributing more (trips, ratings, tenure, referrals) earns more ownership → a lower fee (10% → 8% → 6% tiers) + a quarterly network dividend. Say it concretely — "You own 1,240 shares," "+$142 dividend," "Contribute more, own more" — never "tokens" or "equity." See the Ownership brand card and the driver kit's Ownership screen.
- **Examples:** *"The driver-owned ride network."* · *"Finding your driver…"* · *"Cash out $584.00 instantly"* · *"Drivers keep up to 90%."*

## Visual foundations
- **Palette:** a single **Electric Blue** (`--blue-500` `#2F55FF`) as the brand accent, paired with **gently warm neutrals** (hue ~55, very low chroma) so the cool blue reads modern *and* human. Signal colors: **cyan** (`--verified`, the on-chain cue — used sparingly), **green** (`--money`, earnings), amber (pending), red (danger). Max one or two background colors per surface: warm off-white (`--bg-page`) or near-black ink (`--bg-inverse`).
- **Type:** **Space Grotesk** (display — headings, big numbers, wordmark; tracking −0.02 to −0.03em), **Plus Jakarta Sans** (UI/body, 15px default, line-height 1.6), **JetBrains Mono** (ledger rows, fares, IDs — always tabular). See Fonts note below re: substitution.
- **Backgrounds:** solid and calm. Light surfaces on warm off-white; dark surfaces on near-black ink. Signature accents: a soft radial **blue glow** and a faint **grid-line** motif on dark hero/cover surfaces (see title slide). No busy gradients, no photographic hero washes, no textures.
- **Maps:** the app backdrop is a **stylized** warm-grey map (white roads, muted water/park blocks) with an electric-blue route line and a dark circular car marker — a brand illustration, not a real map. If you need a *real* map, use the Maps skill; keep the `--map-*` tokens for tint.
- **Corner radii:** generous but not everything-a-pill. Cards `--radius-lg` (20px); inputs/buttons `--radius-md` (14px); the map bottom-sheet uses `--radius-2xl` (36px) top corners only. Pills for badges, tags, segmented controls, and the primary CTA at small sizes.
- **Cards:** white surface, **1px `--border-subtle`** hairline, soft **`--shadow-md`** (cool-tinted, layered). The signature surface is `Card elevation="overlay"` — the sheet that floats up over the map (rounded top corners + upward shadow). No colored left-border cards.
- **Shadows:** soft, layered, cool-tinted, restrained (`--shadow-xs → lg`). The primary blue button carries a colored **`--shadow-accent`** glow — the one place shadow is expressive.
- **Borders:** 1px hairlines for structure (`--border-subtle`), 1.5px for inputs and selected states (`--border-strong` / `--accent`).
- **Motion:** smooth and calm — `--ease-out` for most, `--ease-spring` for playful moves (switch knob, segmented indicator). Durations 120/200/320ms. Pulsing "ping" ring for live/searching states.
- **Hover:** buttons darken slightly (`brightness(0.94)`); soft controls lift shadow. **Press:** scale down (0.97 buttons, 0.92 icon buttons) — tactile, no color flash.
- **Focus:** 3px electric-blue ring (`--shadow-focus`) on inputs.
- **Transparency/blur:** used sparingly — the status bar blends over the map; no heavy glassmorphism.
- **Imagery vibe:** cool, clean, high-contrast, no grain. Avatars are the main photography slot; identity gets the cyan "verified" ring.

## Iconography
- **Icon set: [Lucide](https://lucide.dev)** — 2px stroke, rounded caps, consistent with the warm-but-precise feel. Loaded from CDN (`unpkg.com/lucide`). Common glyphs: `map-pin`, `navigation`, `car-front`, `wallet`, `zap`, `badge-check`, `route`, `search`, `locate-fixed`.
  - **⚠️ Substitution flag:** Lucide is a chosen stand-in (there's no bespoke Relay icon set yet). It's an excellent match, but swap for a house set later if desired.
- **No emoji, ever.** Trust/verification is communicated with the Lucide `badge-check` glyph in cyan, not ✅.
- **No hand-drawn SVG icons** — use Lucide. The only bespoke vectors are the stylized map route/markers and the avatar verified-check.
- **Logo:** none provided. The brand renders as the **"Relay." type wordmark** (Space Grotesk 700; the trailing dot is always Electric Blue). Do not invent a mark.

## Fonts note
Space Grotesk, Plus Jakarta Sans, and JetBrains Mono are all loaded from **Google Fonts** (`tokens/fonts.css`). These are the intended typefaces, not fallbacks — but if you have licensed/self-hosted files, swap the `@import` for local `@font-face` rules.

---

## Index / manifest
Root:
- `styles.css` — global entry (import this one file). `@import`s the token files only.
- `tokens/` — `fonts.css`, `colors.css`, `typography.css`, `spacing.css`.
- `thumbnail.html` — homepage tile.
- `SKILL.md` — Agent-Skills-compatible entry.

**Components** (`window.RelayDesignSystem_411177.*`):
- Forms (`components/forms/`): `Button`, `IconButton`, `Input`, `Switch`, `SegmentedControl`
- Display (`components/display/`): `Card`, `Badge`, `Tag`, `Avatar`, `StatTile`, `ListRow`

**UI kits:**
- `ui_kits/website/` — **marketing website** (Home, Services, About, Contact, Booking) with shared nav/footer and **form validation** on the booking + contact forms. This is the surface the Book_A_Taxi brief specifies.
- `ui_kits/rider/` — full rider app: login → tabbed shell (**Ride** booking flow → confirm → match → live tracking → in-trip → receipt/rating; **Activity**; **Ownership**; **Account**). Includes a step-by-step journey storyboard.
- `ui_kits/driver/` — full driver app: tabbed shell (**Drive** go-online → request → pickup/dropoff → complete; **Earnings**; **Ownership**; **Account**). Includes a journey storyboard.

**Slides:** `slides/` — 5-slide investor deck (title, problem, solution, comparison, market & ask).

**Foundations:** `guidelines/` — specimen cards for Colors, Type, Spacing, Brand (shown on the Design System tab).

### Intentional additions
- **`SegmentedControl`, `StatTile`, `ListRow`, `Avatar` (verified variant)** — not in any prior source (there was none); added because a dual-sided ride app can't be built without them (mode switching, earnings dashboards, trip/ledger lists, verified identity).
