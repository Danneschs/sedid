# src/pages/DebuggerPage.module.css

Styles for [DebuggerPage.md](DebuggerPage.md). Tokens: [../theme.md](../theme.md).

| Class | Rules |
|---|---|
| `.page` | `flex: 1`, `min-height: 0`, flex column (fills the page area of [Grid](../Grid.md); the page itself never scrolls) |
| `.body` | `flex: 1`, `min-height: 0`, grid columns `calc(50% - 8px) calc(50% - 8px)` (lengths, so they can animate), gap 16px, padding `16px var(--gap-window) 20px`; with `prefers-reduced-motion: no-preference` `grid-template-columns` transitions in 0.25s ease (with `.pair`) |
| `.body.narrowLeft` | terminal and files both collapsed: columns `42px calc(100% - 58px)` (the left column is a strip) |
| `.left`, `.right` | flex columns, gap 16px, `min-width: 0`, `min-height: 0` |
| `.left > :nth-child(1)` / `(2)` | `flex: 1.15 1 0` / `flex: 1 1 0` (top and bottom part of the left column; both collapsed they keep these, so the two strips fill the column) |
| `.noTerminal > :nth-child(1)`, `.noFiles > :nth-child(2)` | `flex: none`: the one collapsed panel is just its header, the other takes the height |
| `.right > *` | `flex: none` (the step card keeps its own height; `.pair` and `.idle` override it) |
| `.pair` | `flex: 1`, `min-height: 0`, two equal columns `calc(50% - 8px)` (lengths, not `fr`, so the columns can animate), gap 16px; with `prefers-reduced-motion: no-preference` `grid-template-columns` transitions in 0.25s ease |
| `.pair.program` / `.pair.steps` | Program / Steps collapsed: columns `42px calc(100% - 58px)` / `calc(100% - 58px) 42px` (the collapsed panel is a strip) |
| `.right > .idle` | `flex: 1`, `--pad: 24px` (card before the first run fills the column) |
| `.idleText` | `margin: auto` (centered), max width 360px, `--graphite`, centered text |
| `.idleTitle` | `--ink`, 600, 4px below |
| `@media (max-width: 1000px)` | `.body` scrolls (`overflow: auto`) under the control bar, one column (also `narrowLeft`); `.left` and `.right` back to `min-height: auto` so they grow with their parts (otherwise the rows split the height and the parts overlap); `.pair` one column (also when collapsed); every part of `.left`, `.right`, `.pair` at least 320px tall, except a collapsed panel (`.noTerminal`/`.noFiles` one, every `.strip` child, the collapsed Program or Steps: `min-height: auto`, just its header) |
