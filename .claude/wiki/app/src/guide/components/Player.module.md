# src/guide/components/Player.module.css

Styles for [Player.md](Player.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.player` | flex column, gap 14, padding 18/20/14, radius `--r-panel`, `--surface`, shadow `--shadow-zone` + 1px `--rule` ring |
| `.stage` | everything above the controls: relative flex column, gap 14; defines `--ease-calm` = `cubic-bezier(0.22, 1, 0.36, 1)` (slow, soft landing) for the veil |
| `.start` | idle start button: absolute, `inset: -8px`, z-index 1, frosted glass: `linear-gradient(160deg, var(--glass-from), var(--glass-to))`, inset 1px `--glass-edge` top highlight, `backdrop-filter: blur(1px) saturate(160%)`, radius 12, grid-centred content, pointer (`progress` when disabled); opacity transition 700ms `--ease-calm` |
| `.gone` | after start: opacity 0, no pointer events, `visibility: hidden` only after the 700ms fade (then out of tab order and accessibility tree) |
| `.big` | glass disc around the play icon: 76px circle, `--glass-disc`, `backdrop-filter: blur(10px) saturate(180%)`, soft drop shadow + rim (inset `--glass-rim` ring and `--glass-edge` top highlight); icon `--signal`, filled, not shifted (the `play` path is drawn right of the box center, so the triangle's centroid sits in the middle); scale 1.06 on hover; opacity 0.5 when disabled (not while `.gone`); inside `.gone` scales to 1.15 over 700ms `--ease-calm` |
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
| `.out` | output lines `--out-bg` background, `--out-ink` text |
| `.space` | pattern/hold box: min-height 44, padding 8×12, 1.5px `--rule-strong` border, radius 10, mono 14px, pre-wrap |
| `.changed` | border `--signal` + 3px `--signal-soft` ring |
| `.empty` | "prázdný": `--graphite`, UI font 13px, italic |
| `.removed` / `.added` | `--diff-removed` + line-through / `--diff-added`, no underline; radius 3 |
| `.caption` | min-height 44, 14.5px, line-height 1.45 |
| `.controls` | wrapping row, gap 6, top border `--rule`, padding-top 10 |
| `.dots` | wrapping row of 7px circles `--rule`; `.on` `--signal` |
| `.failed` | `--graphite`, 14px |
| `.try` | layout of the "Do skládačky" PuzzleButton: pushed right (`margin-left: auto`), the "Vyzkoušet v debuggeru" TryButton follows it; the look is the soft Button's |
| `.flight` | the flying copy (in `<body>`): fixed, z-index 50, padding 3×8, radius 6, `--signal-soft` + `--signal`, mono 500 13px, `white-space: pre`, no pointer events, blue shadow |

- Up to 900px: `.cols` one column (input, pattern/hold, output under each other), `.arrow` rotated 90° (points down), `.lines` without min-height.
- Transitions use `--t-fast`; the theme turns them off with reduced motion.
