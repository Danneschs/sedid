# src/guide/components/Player.module.css

Styles for [Player.md](Player.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.player` | flex column, gap 14, padding 18/20/14, radius `--r-panel`, `--surface`, shadow `--shadow-zone` + 1px `--rule` ring |
| `.stage` | everything above the controls: relative flex column, gap 14 |
| `.idle` | on `.stage`: every child but `.start` at opacity 0.45 and `grayscale(1)` |
| `.start` | idle start button: absolute, `inset: -6px`, z-index 1, transparent, radius 10, grid-centred content, pointer (`progress` when disabled) |
| `.big` | 72px `--signal` circle with the `--surface` play icon, 4px left padding (optical centre), shadow `0 6px 20px rgb(29 78 160 / 0.3)`; scale 1.06 on hover; `--rule-strong`, no shadow when disabled |
| `.head` | wrapping row, gap 8×10, 13px |
| `.label` | 11.5px, 600, uppercase, letter-spacing 0.04em, `--graphite` (header and column labels) |
| `.line` | command line chip: `--term-bg` / `--term-ink`, radius `--r-control`, wraps anywhere |
| `.cycle` | pushed right, `--graphite` |
| `.program` | wrapping chip row; `li` mono chip `--sunken`, radius `--r-chip`; `.on` `--signal-soft` + `--signal`; `.skipped` same colors at opacity 0.45 |
| `.cols` | grid `1fr 22px 1.15fr 22px 1fr`, gap 8 |
| `.col` | flex column, gap 6, `min-width: 0` |
| `.arrow` | `--rule-strong`, 18px, 26px top padding |
| `.lines` | mono 13px list, gap 4, min-height 92px; `li` padding 3×8, radius 6, pre-wrap, min-height of one row (empty lines keep their row) |
| `.now` / `.done` | current input line `--signal-soft` + `--signal` 500 / read lines `--rule-strong` |
| `.out` | output lines `#f1f8f3` background, `#1f5c36` text |
| `.space` | pattern/hold box: min-height 44, padding 8×12, 1.5px `--rule-strong` border, radius 10, mono 14px, pre-wrap |
| `.changed` | border `--signal` + 3px `--signal-soft` ring |
| `.empty` | "prázdný": `--graphite`, UI font 13px, italic |
| `.removed` / `.added` | `#fde7a6` + line-through / `#c9f0d3`, no underline; radius 3 |
| `.nl` | `↵` in `--rule-strong` |
| `.caption` | min-height 44, 14.5px, line-height 1.45 |
| `.controls` | wrapping row, gap 6, top border `--rule`, padding-top 10 |
| `.btn` | IconButton as a `--sunken` circle, hover `--rule` |
| `.play` | enabled: `--signal` background (also on hover), icon `--surface` |
| `.dots` | wrapping row of 7px circles `--rule`; `.on` `--signal` |
| `.failed` | `--graphite`, 14px |
| `.try` | pill pushed right, 32px high, `--signal-soft` + `--signal`, 13px 500; hover inset `--signal` ring |
| `.flight` | the flying copy (in `<body>`): fixed, z-index 50, padding 3×8, radius 6, `--signal-soft` + `--signal`, mono 500 13px, `white-space: pre`, no pointer events, blue shadow |

- Up to 900px: `.cols` one column (input, pattern/hold, output under each other), `.arrow` rotated 90° (points down), `.lines` without min-height.
- Transitions use `--t-fast`; the theme turns them off with reduced motion.
