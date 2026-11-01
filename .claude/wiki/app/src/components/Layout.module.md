# src/components/Layout.module.css

Styles for [Layout.md](Layout.md). Tokens: [../theme.md](../theme.md).

| Class | Rules |
|---|---|
| `.frame` | column, `height: 100%`, `overflow: hidden` |
| `.section` | flex 1, `min-height: 0`, column — gives the `Shell` inside a definite height so zones scroll |
| `.shell` | column, gap `--gap-zone`, `height: 100%`, padding `0 --gap-window --gap-window`, `--paper` bg, `overflow: hidden` (page never scrolls) |
| `.top` | column, gap 8 (action bar, options, notices) |
| `.columns` | flex 1, `min-height: 0`, flex row, `overflow-x: auto` (window scrolls sideways when columns at min width don't fit) |
| `.column` | `flex: 1 1 0` (grow overridden inline), column, `min-width: var(--min-column)` |
| `.slot` / `.fixed` | relative flex column `1 1 0` / `flex: none` for collapsed zones |
| `.drop` + `.before` `.after` `.left` `.right` | absolute dashed `--signal` overlay with translucent signal-soft bg, `pointer-events: none`; covers top half / bottom half / left 30% / right 30% |
| `.splitter` | `flex: none`; `.betweenColumns` width `--gap-zone`, `.betweenRows` height `--gap-zone` |
| `.active` | `touch-action: none`; cursors `col-resize`/`row-resize`; `::after` line (inset 8×6 or 6×8) invisible until hover/focus (`--rule-strong`), `--signal` while dragging (`:active`); native outline removed |
| `.split` | grid `repeat(auto-fit, minmax(220px, 1fr))`, gap 20 — side by side, stacked in a narrow zone |
| `.stack` | column (gap set inline) |
| `.subsection` / `.subhead` | column gap 8 / wrapping row, min-height 36, `h3` at `--fs-label` 600 with `margin-right: auto` |
| `.grow` | `flex: 1 0 auto` |
