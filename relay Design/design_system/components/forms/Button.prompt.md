One tappable action. `primary` = the single main action on a screen; `secondary`/`ghost` support it; `inverse` on dark surfaces; `danger` for destructive confirms.

```jsx
<Button variant="primary" size="lg" fullWidth>Confirm pickup</Button>
<Button variant="secondary" leadingIcon={<Icon name="map-pin" />}>Change stop</Button>
<Button variant="ghost" size="sm">Cancel</Button>
```

Sizes `sm|md|lg` (heights 36/46/54). `loading` shows a spinner and disables. Primary carries a soft blue glow shadow; press scales to 0.97.
