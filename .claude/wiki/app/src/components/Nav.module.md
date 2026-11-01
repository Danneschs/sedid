# src/components/Nav.module.css

Styles for [Nav.md](Nav.md). Tokens: [../theme.md](../theme.md).

| Class | Rules |
|---|---|
| `.bar` | wrapping row, gap 8×24, min-height 64, padding `0 --gap-window`, `--surface` bg, bottom border `--rule` |
| `.brand` | inline-flex gap 2, 22px/600, nowrap |
| `.brandMark` | padding 0 8, `--r-chip`, `--signal` bg, white, 500, `rotate(-3deg)` |
| `.tabs` | wrapping row gap 4, `margin-left: auto` |
| `.tab` | relative inline-flex, height 40, padding 0 14, no border, `--r-control`, transparent, `--graphite`, inherited font 500, no underline, nowrap, pointer; hover `--ink` on `--sunken` |
| `.active` | `--ink`; `::after` 2px `--signal` underline (inset 14 left/right, 4 from bottom) |
| `.end` | row gap 8 |
