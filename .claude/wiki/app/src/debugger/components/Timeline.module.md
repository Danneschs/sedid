# src/debugger/components/Timeline.module.css

Styles for [Timeline.md](Timeline.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.timeline` | column gap 6 |
| `.hidden` | hidden-steps note, padding-left 38, 14px `--graphite` |
| `.cycle` | relative, padding-bottom 6; `::before` = 3px vertical `--sunken` line connecting nodes (left 12.5px, from top 26px; shorter on last cycle) |
| `.cycleHead` | 32px row gap 10, `--fs-label` 600 |
| `.node` | 28px `--ink` circle, white 13px/600 number |
| `.steps` | `<ol>` no list style, padding-left 30 |
| `.step` | full-width left-aligned transparent button row, gap 10, min-height 34, padding 4 8, `--r-control`; hover sunken; `[aria-current='step']` → `--marker` bg, weight 600 |
| `.num` | min-width 2.2ch, 13px `--graphite`, right-aligned |
| `.label` / `.mono` | `--fs-label` / mono `--fs-mono` |
| `.past .label, .past .mono` | `--graphite` |
| `.tags` | row gap 4, `margin-left: auto` |
