# src/components/puzzle/puzzle.module.css

Styles for [Puzzle.md](Puzzle.md). Tokens: [../../styles/theme.md](../../styles/theme.md).

## Local variables
- Group classes set `--c`: `.edit` `--g-edit`, `.print` `--g-print`, `.hold` `--g-hold`, `.flow` `--g-flow`, `.jump` `--g-jump`, `.file` `--g-file`, `.struct` `--g-struct`. Pieces draw their body and tab from `--c`.
- `--bg` = color of the surface under a piece (notch is drawn in it): `.palette` → `--sunken`, `.canvas` → `--surface`.

## Pieces
| Class | Rules |
|---|---|
| `.piece, .blockHead, .blockJaw` | relative flex row gap 10, min-height 52, padding `8px 14px 12px`, radius 12, bg `--c`, white text, inset bottom shadow 4px (18% black), left-aligned |
| `.piece, .blockHead` | full width, weight 500 |
| `[aria-pressed='true']` | selected: 3px `--ink` outline offset 2; with `:focus-visible` outline becomes `--signal` |
| `::before` (piece, head) | top notch 30×8 at left 26, rounded bottom, filled `--bg` |
| `::after` (piece, head, jaw) | bottom tab 30×8 at bottom −8 / left 26, `z-index 1`, `color-mix(--c, black 18%)` — fills the next piece's notch |
| `.letter` / `.name` / `.param` | 17px/500 min 1.2ch / 15px / white chip, `--ink`, 13.5px, `--r-chip` |
| `.stack` | column; pieces touch on canvas; `.palette .stack` gap 12 |
| `.block` | column (C-block) |
| `.blockHead` | no bottom-left radius; tab moved to left 46 |
| `.blockInner` | column, min-height 40, padding-bottom 14, 20px left border in `--c` (the C arm) |
| `.blockJaw` | min-height 34, padding `4px 14px 8px`, no top-left radius |
| `.gap` | drop gap: margin 12 0, min-height 52, 2px dashed `--rule-strong`, radius 12, `--graphite`, `--fs-label` |

## Palette and window
| Class | Rules |
|---|---|
| `.paletteGroup` / `.paletteHead` / `.swatch` | column gap 10 / row gap 8 `--fs-label` 500 `--graphite` / 12px square radius 3 bg `--c` |
| `.window` | column, `height: 100%`, radius 24, white, overflow hidden |
| `.windowHead` | 64px row space-between, padding `0 16px 0 24px`; `h2` 20px/600 |
| `.columns` | grid `280px 1fr 360px` (palette \| canvas \| settings), flex 1, `min-height: 0` |
| `.palette` | column gap 22, padding `16px 20px 24px`, scrolls, `--sunken` |
| `.canvas` | padding 28 32, scrolls, white with 22px dotted radial-gradient grid in `--rule`; inner `.stack` max-width 460 |
| `.emptyCanvas` | margin-top 40, centered, `--graphite` |
| `.side` | scrolls, 1px `--sunken` left border |
| `.result` | footer row gap 14, min-height 56, padding 12 24, `--sunken`; label `--graphite` `--fs-label`; `code` 16px `pre-wrap` |

## Settings
| Class | Rules |
|---|---|
| `.settings` | column gap 20, padding `16px 20px 24px` |
| `.settingsHead` | column gap 6, padding 14 16, radius 12, bg `--c`, white; `b` 600 |
| `.explain` | `--fs-label`; `::first-letter` uppercased |
| `.settingsEmpty` | padding 24 20, `--graphite` |
| `.settingsBody` | column gap 16 |
| `.settingsActions` | wrapping row gap 4; `.delete` `margin-left: auto` |
