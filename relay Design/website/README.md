# Relay / Book_A_Taxi — Website UI Kit

The **marketing website** — the surface the course assignment ("Book_A_Taxi") calls for: Home, Services, About, Contact, and a **Booking page with form validation**, all linked through a shared top navigation and footer.

## Run
Open `index.html`. Use the top nav (Home / Services / About / Contact) and the **Book a ride** button. Every page links to the others; the booking form and contact form both validate.

## Rubric coverage
- **Folder structure & homepage** — this kit + `HomePage` in `pages.jsx`.
- **Additional pages** — `ServicesPage`, `AboutPage`, `ContactPage` (design-consistent, shared `PageHead`/`Section`).
- **Navigation** — `Nav` (sticky top bar) + `Footer` link every page via `go(pageId)`.
- **Booking page, linked** — `BookingPage.jsx`, reachable from nav, hero, services, and footer.
- **Form validation** — `BookingPage` validates name, phone (regex), pickup, destination (must differ from pickup), date, and time, with inline errors on blur and on submit, then a confirmation state. `ContactPage` validates name/email/message.

## Files
- `index.html` — mounts the app; loads the DS bundle, Lucide, and the scripts below.
- `site.jsx` — `WebsiteApp` shell + client-side page routing (`go`).
- `Nav.jsx` — `Nav` (sticky navigation) and `Footer`.
- `pages.jsx` — `HomePage`, `ServicesPage`, `AboutPage`, `ContactPage`, shared `PageHead`/`Section`.
- `BookingPage.jsx` — booking form with validation + live fair-fare summary.

## Notes
- All pages compose the design-system primitives (`Button`, `Input`, `Card`, `Badge`, `Tag`, `SegmentedControl`, `StatTile`) — nothing is re-implemented.
- Brand voice throughout: concrete money, the transparent 10% split, quiet "verified/ledger" cues.
- Routing is client-side state (single-page). To split into real routes for handoff, map each `page` id to a file/route.
