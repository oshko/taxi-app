# Relay — Driver UI Kit

Interactive recreation of the **Relay driver app** (earnings + dispatch side).

## Run
Open `index.html`. On **Drive**, toggle Go online, press **Simulate** to receive a ride request, **Accept**, navigate pickup → dropoff, then **Complete** lands on **Earnings**. Bottom tabs: Drive / Earnings / Ownership / Account.

## Files
- `index.html` — mounts the app.
- `app.jsx` — tabbed shell (Drive / Earnings / Ownership / Account); the Drive tab holds the dispatch sub-flow (`home → request → ontrip → complete`) + phone shell + tab bar.
- `DriverScreens.jsx` — `DriverHome`, `RideRequest` (big "you keep" number + countdown), `DriverEarnings` (hero stat, weekly bars, ledger, instant cash-out), `OwnershipScreen` (shares, tier ladder, network split, dividend).
- `DriverMore.jsx` — `DriverOnTrip` (navigate pickup/dropoff), `DriverAccount`, `DTabBar`.
- `MapCanvas.jsx` — shared from the rider kit (`../rider/MapCanvas.jsx`).

## Notes
- The driver side leads with money: the largest number on any request/earnings screen is what the driver **keeps**, in green (`--money`), display font, tabular figures.
- `StatTile emphasis` is the dark hero tile for the single most important number.
- Ledger rows show `verified` as the quiet trust cue; instant cash-out uses the `zap` icon.
