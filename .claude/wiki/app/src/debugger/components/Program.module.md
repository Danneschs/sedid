# src/debugger/components/Program.module.css

Styles for [Program.md](Program.md). Tokens: [../../../theme.md](../../../theme.md).

| Class | Rules |
|---|---|
| `.list` | no margin, padding or bullets; `13.5px/1.75 --font-mono` |
| `.row` | grid `24px 26px 1fr` (number, breakpoint, code), radius 6px |
| `.now` | `--signal-soft` bg; its number `--signal` |
| `.no` | `--rule-strong`, 12px, right-aligned, 8px right padding |
| `.bp` | 22 × 22px transparent round button (bigger than the dot, easy to hit), focus outline offset 0; `::before` = 10px dot, on hover a `--rule-strong` ring |
| `.on` | dot filled `--stop` (also on hover) |
| `.code` | `pre` inheriting the font, `pre-wrap`, `overflow-wrap: anywhere` |
