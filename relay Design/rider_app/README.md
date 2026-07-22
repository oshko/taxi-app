# Relay — Rider UI Kit

Interactive click-through recreation of the **Relay rider app** (the ride-booking side).

## Run
Open `index.html`. Use the step chips beside the phone, or interact directly:
Continue → pick a saved place → choose a tier → Confirm → auto-matches → live tracking.

## Files
- `index.html` — mounts the app; loads the DS bundle, Lucide, and the scripts below.
- `app.jsx` — tabbed shell (Ride / Activity / Ownership / Account); the Ride tab holds the booking sub-flow (`idle → confirm → matching → tracking`) + iPhone shell + bottom tab bar.
- `RiderScreens.jsx` — `LoginScreen`, `WhereToScreen`, `ConfirmScreen`, `MatchingScreen`, `TrackingScreen` (tracking surfaces the driver's ownership/co-owner status).
- `RiderMore.jsx` — `RiderActivity`, `RiderOwnership` (rider stake + `NetworkSplit` + dividend), `RiderAccount`, `TabBar`.
- `MapCanvas.jsx` — stylized branded map backdrop (not a real map) with route, pins, and a moving car marker.

## Notes
- Screens compose the shared primitives from the design system (`Button`, `Input`, `Card`, `Badge`, `Avatar`, `ListRow`, `SegmentedControl`) — nothing is re-implemented.
- The **transparent fare breakdown** on the Confirm screen (Fare → 10% fee → "Driver keeps") is the signature moment; keep it on any booking screen.
- **Mutual ownership:** riders see the driver's stake during a trip, and the Ownership tab shows the rider's own shares. `NetworkSplit` shows the fair, auditable allocation (drivers/riders/team/treasury) with dividends pro-rata to shares — the percentages are a working proposal to set with the founder.
- `Card elevation="overlay"` is the map bottom-sheet pattern used throughout.
