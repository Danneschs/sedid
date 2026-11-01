# src/components/Field.module.css

Styles for [Field.md](Field.md). Tokens: [../styles/theme.md](../styles/theme.md).

| Class | Rules |
|---|---|
| `.field` | column, gap 6 |
| `.label` | `--fs-label`, weight 500, `--graphite` (also used for `<legend>`) |
| `.input` | 40px, padding 0 12, no border, `--r-control`, `--sunken` bg; focus outline offset 0 |
| `.mono` | mono font, `--fs-mono` |
| `.hint` | 13.5px, `--graphite` |
| `.choice` | reset fieldset (no margin/padding/border), column gap 6 |
| `.pills` | wrapping row, gap 6 |
| `.pill` | 32px sunken pill label, `--fs-label`; hover `--rule`; radio input visually hidden (absolute, opacity 0); checked → `--ink` bg, white; focus ring via `:has(input:focus-visible)` |
