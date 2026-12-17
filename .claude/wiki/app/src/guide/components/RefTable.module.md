# src/guide/components/RefTable.module.css

Styles for [RefTable.md](RefTable.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.table` | white card like the lesson player: `--surface`, radius `--r-panel`, padding 4×20, shadow `--shadow-zone` + 1px `--rule` ring |
| `.row` | grid: `--code-cols` columns up to 150px + `1fr`, gap 4×16, 14px; full card width (`margin: 0 -20px`, padding 10×20); top border `--rule`, none on the first row |
| `.head` | column labels like the player's: 11.5px/600, uppercase, letter-spacing 0.04em, `--graphite`, 12px top padding |
| `.syntax` | `--font-mono`, `--signal` |

Up to 800px: code cells side by side, explanation on its own row below, `.head` hidden.
