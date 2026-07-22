Single-line text field. Focus shows the electric-blue ring; `error` turns it red with a message.

```jsx
<Input label="Where to?" placeholder="Enter destination"
  leading={<Icon name="search" />} value={dest} onChange={e => setDest(e.target.value)} />
<Input label="Phone" type="tel" error="Enter a valid number" />
```

52px tall, 1.5px border, `--radius-md`. Pair `leading` with a search/pin icon for address fields.
