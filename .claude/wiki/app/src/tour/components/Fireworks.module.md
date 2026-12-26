# src/tour/components/Fireworks.module.css

Styles for [Fireworks.md](Fireworks.md). Tokens: [theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.show` | fixed over the page, `z-index: 2`, below modals (top layer), content in the middle, `pointer-events: none`; fades out 6.1 s after the start |
| `.canvas` | fills `.show` |
| `.caption` | card (`--surface`, `--rule` border, shadow); fades in |
| `.text` | 26–40px by the window width; both texts in one grid cell |
| `.before` / `.after` | the text before the substitution leaves at 1.9 s, the one after it (`--signal`) pops in at 2.1 s |
| `.command` | the substitution as a terminal chip, comes in at 1 s |

The base rules are the final state (`.before` invisible, `.after` and `.command` visible), so with reduced motion, where theme.css turns animations off, the caption is complete.
