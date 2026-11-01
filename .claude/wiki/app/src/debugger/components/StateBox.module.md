# src/debugger/components/StateBox.module.css

Styles for [StateBox.md](StateBox.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.state` | column gap 8 |
| `.pattern` / `.hold` | set local vars `--c`/`--c-soft` to `--pattern`/`--pattern-soft` or `--hold`/`--hold-soft` |
| `.head` | row gap 8 |
| `.title` | chip-like heading: padding 2 10, `--r-chip`, bg `--c-soft`, text `--c`, `--fs-label` 600 |
| `.flag` | "změněno": padding 2 8, `--r-chip`, `--marker`, 13px/500 |
| `.value` | `<pre>`: min-height 48, padding 8 12, 2px border `--c-soft`, bg `--c-soft`, `--r-control`, `--fs-state` (18), line-height 28, `pre-wrap`, `word-break: break-all` |
| `.changed .value` | border `--c`, white bg |
| `.empty` | UI font, `--fs-base`, `--graphite` |
