# src/tour/components/Tour.module.css

Styles for [Tour.md](Tour.md). Tokens: [theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.tour` | the dialog: fixed over the whole window, transparent, no border or padding, `overflow: hidden`; `::backdrop` transparent |
| `.hole` | the highlight: absolute, radius `--r-panel`, 2px `--signal` outline, a 200vmax `--veil` shadow that dims the rest; position and size move in 0.25s |
| `.none` | no element to point at: zero size in the middle, no outline (only the dimming) |
| `.bubble` | absolute card 360px wide (at most the window − 24px), `--surface`, `--rule` border, shadow; position moves in 0.25s |
| `.waiting` | `visibility: hidden` until the first position is known |
| `.intro` | the bubble of a part's intro: 460px wide (at most the window − 24px), more padding, title 28px, text 15.5px |
| `.parts` | the row of the three parts: `--sunken` pills, the one with `aria-current` filled with `--signal` |
| `.head` / `.count` | title row / "3 z 16" in small `--graphite` |
| `.buttons` / `.skip` | button row / the end button pushed to the left |
