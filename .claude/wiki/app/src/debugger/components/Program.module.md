# src/debugger/components/Program.module.css

Styles for [Program.md](Program.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.subtitle` | header subtitle: `min-width: 0`, overflow hidden, `text-overflow: ellipsis`; hidden by `@container (max-width: 380px)` (the Panel's width), so the puzzle button and the toggle stay inside |
| `.list` | no margin, padding or bullets; `13.5px/1.75 --font-mono` |
| `.row` | grid `26px 1fr auto` (breakpoint, code, jump marker), radius `0 6px 6px 0` (square on the left so the stripe runs on), inset 3px left stripe in `--sec` (transparent without) |
| `.now` | `--signal-soft` bg |
| `.label` | label row: `--sec` (else `--graphite`), weight 600; 6px top margin unless first |
| `.target` | label a hovered, focused or current jump leads to: the section stripe plus an inset 1.5px `--signal` ring, `--signal` text |
| `.bp` | 22 × 22px transparent round button (bigger than the dot, easy to hit), focus outline offset 0; `::before` = 10px dot, on hover a `--rule-strong` ring |
| `.on` | dot filled `--stop` (also on hover) |
| `.code` | `pre` inheriting the font, `pre-wrap`, `overflow-wrap: anywhere`; hanging indent (`padding-left: 2ch; text-indent: -2ch`) so a wrapped command continues indented |
| `.nested` | 14px left margin (commands after a label) |
| `.detail` | spans the code and jump columns (`grid-column: 2 / -1`), margin `-2px 0 4px`, 8px right padding, `--graphite`, `12.5px/1.45 --font-ui`, `white-space: pre-line`, `overflow-wrap: anywhere` |
| `.outcome` | flex row, wraps, baseline-aligned, gap `2px 8px`, 2px top margin, `white-space: normal` (tag and texts in the `.detail` font); `.now .outcome` in `--ink` (otherwise `--graphite` from `.detail`) |
| `.jump` | jump marker: 0 8px padding, `--sec` of the target (else `--graphite`), 12px, no wrap |
| `.sec1`–`.sec4` | `--sec` = `--sec-1`…`--sec-4` ([theme](../../theme.md)) |
