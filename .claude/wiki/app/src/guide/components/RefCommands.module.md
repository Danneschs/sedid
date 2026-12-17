# src/guide/components/RefCommands.module.css

Styles for [RefCommands.md](RefCommands.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.groups` | one column (flex column), gap 16 |
| `.group` | white card like the lesson player: `--surface`, radius `--r-panel`, padding 14/20/4, shadow `--shadow-zone` + 1px `--rule` ring; `h3` small label (11.5px/600, uppercase, letter-spacing 0.04em, `--graphite`), overriding the page's `.col h3` |
| `.row` | grid `190px 1fr`, gap 6×16, 14px; full card width (`margin: 0 -20px`, padding 10×20) so the top border `--rule` (none on the first row) and the `:target` background `--signal-soft` reach the card edges; `scroll-margin-top: 16px` |
| `.syntax` | `--font-mono` 13.5px/500, `--signal`, wraps anywhere |
| `.example` | second column, wrapping flex row, gap 6, mono 12.5px, `tab-size: 4`; `code` (the command) a terminal chip `--term-bg` / `--term-ink`; `span` (input) `--sunken` chip; `.out` (output) green chip `--out-bg` / `--out-ink` like the player's output; chips radius 6, padding 2×8, `pre-wrap`; `i` arrow `--graphite` 15px |

Up to 800px: rows are one column (syntax above explanation and example).
