# src/shared/components/ui/Sheet.module.css

Styles for [Sheet.md](Sheet.md). Tokens: [../../../theme.md](../../../theme.md).

| Class | Rules |
|---|---|
| `.sheet` | `<dialog>` reset: no max sizes, padding, border; radius 24; transparent bg. Closed state: opacity 0, `translateY(12px) scale(0.98)`; transitions of `opacity` and `transform` (`--t-sheet`, ease-out) plus `overlay` and `display` with `allow-discrete`, so a closing dialog stays in the top layer and visible until it has faded out |
| `.large` | 94vw × 90vh |
| `.small` | width `min(560px, 94vw)`, max-height 90vh |
| `.sheet[open]` | opacity 1, no transform; `@starting-style` sets the closed values, so opening animates from them |
| `.sheet::backdrop` | closed: transparent, `blur(0)`; transitions of `background-color` and `backdrop-filter` (`--t-sheet`) plus `overlay`/`display` `allow-discrete` |
| `.sheet[open]::backdrop` | `--veil` + `backdrop-filter: blur(4px)`; `@starting-style` transparent, `blur(0)` |
| (browsers without `@starting-style` / `allow-discrete`) | the dialog appears and disappears without animation |
| `.card` | white column, radius 24 |
| `.cardHead` | 64px row, space-between, padding `0 16px 0 24px`; `h2` 20px/600 |
| `.cardBody` | column gap 14, padding `0 24px 24px` |
| `.large .card` / `.large .cardBody` | in a large sheet the card is `height: 100%` and the body `flex: 1; min-height: 0` (fills the rest under the header; used by the puzzle) |
