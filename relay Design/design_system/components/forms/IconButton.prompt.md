Icon-only tappable control — map zoom/recenter, header actions, close/back. Always supply an accessible `label`.

```jsx
<IconButton label="Recenter map" variant="soft"><Icon name="locate-fixed" /></IconButton>
<IconButton label="Close" variant="ghost" shape="rounded"><Icon name="x" /></IconButton>
```

`soft` (default) is a white chip with hairline border + shadow — the standard floating map control. Sizes 36/44/52; press scales to 0.92.
