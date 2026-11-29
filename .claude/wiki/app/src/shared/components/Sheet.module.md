# src/shared/components/Sheet.module.css

Styles for [Sheet.md](Sheet.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.sheet` | `<dialog>` reset: no max sizes, padding, border; radius 24; transparent bg |
| `.large` | 94vw × 90vh |
| `.small` | width `min(560px, 94vw)`, max-height 90vh |
| `.sheet::backdrop` | `rgb(22 25 31 / 0.4)` + `backdrop-filter: blur(4px)` |
| `.sheet[open]` | `rise` animation (`--t-sheet`, ease-out): from opacity 0, translateY 12px |
| `.card` | white column, radius 24 |
| `.cardHead` | 64px row, space-between, padding `0 16px 0 24px`; `h2` 20px/600 |
| `.cardBody` | column gap 14, padding `0 24px 24px` |
| `.large .card` / `.large .cardBody` | in a large sheet the card is `height: 100%` and the body `flex: 1; min-height: 0` (fills the rest under the header; used by the puzzle) |
