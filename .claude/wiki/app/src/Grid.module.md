# src/Grid.module.css

Styles for [Grid.md](Grid.md). Tokens: [theme.md](theme.md).

| Class | Rules |
|---|---|
| `.frame` | column, `height: 100%`, `overflow: hidden` — the window never scrolls |
| `.page` | flex 1, `min-height: 0`, column — gives a page a definite height, so it can be `height: 100%` and scroll by itself (e.g. the guide page) |
| `.bar` | grid `1fr auto 1fr` (equal sides, so the tabs are centered in the window), gap 8×24 (8×12 below 720px, so brand and icons fit a phone), min-height 64, padding `0 --gap-window`, `--surface` bg, bottom border `--rule` |
| `.brand` | inline-flex gap 2, 22px/600, nowrap |
| `.brandMark` | padding 0 8, `--r-chip`, `--signal` bg, `--surface` text, 500, `rotate(-3deg)` |
| `.tabs` | wrapping row gap 4, middle column; below 720px: own row under brand and icons (`grid-row: 2`, full width), centered |
| `.tab` | relative inline-flex, height 40, padding 0 14, no border, `--r-control`, transparent, `--graphite`, inherited font 500, no underline, nowrap, pointer; hover `--ink` on `--sunken` |
| `.active` | `--ink`; `::after` 2px `--signal` underline (inset 14 left/right, 4 from bottom) |
| `:root[data-transition="page"] .bar` / `.page` | `view-transition-name: navbar` / `page`: set only while a section changes ([shared/viewTransition.md](shared/viewTransition.md), kind `"page"`), so the navbar stays and only the page animates; the color scheme and language transitions keep animating the whole window. Animations: [theme.md](theme.md) |
| `.end` | row gap 8 (4 below 720px), `justify-self: end` (icon buttons on the right) |
