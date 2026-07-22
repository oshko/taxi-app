Pill of 2–4 exclusive options with a spring-sliding white indicator. Rider/Driver mode, ride tiers, Day/Week/Month filters.

```jsx
<SegmentedControl options={["Ride","Drive"]} value={mode} onChange={setMode} />
<SegmentedControl options={[{label:"Day",value:"d"},{label:"Week",value:"w"}]} value={range} onChange={setRange} />
```

Sits on a sunken track; active label goes to strong ink.
