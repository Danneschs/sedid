# src/pages/DebuggerPage.module.css

Styles for [DebuggerPage.md](DebuggerPage.md). Tokens: [../theme.md](../theme.md).

| Class | Rules |
|---|---|
| `.page` | `flex: 1`, `min-height: 0`, flex column (fills the page area of [Grid](../Grid.md); the page itself does not scroll) |
| `.body` | `flex: 1`, `min-height: 0`, grid of two equal columns, gap 16px, padding `16px var(--gap-window) 20px` |
| `.left`, `.right` | flex columns, gap 16px, `min-width: 0`, `min-height: 0` |
| `.left > :nth-child(1)` / `(2)` | `flex: 1.15 1 0` / `flex: 1 1 0` (top and bottom part of the left column) |
| `.right > :nth-child(1)` | `flex: none` (first part keeps its own height) |
| `.pair` | `flex: 1`, `min-height: 0`, grid of two equal columns, gap 16px |
| `.right > .idle` | `flex: 1`, `--pad: 24px` (card before the first run fills the column) |
| `.idleText` | `margin: auto` (centered), max width 360px, `--graphite`, centered text |
| `.idleTitle` | `--ink`, 600, 4px below |
| `@media (max-width: 1000px)` | `.page` scrolls (`overflow: auto`); `.body` `flex: none`, one column; `.pair` one column; every part of `.left`, `.right`, `.pair` at least 320px tall |
