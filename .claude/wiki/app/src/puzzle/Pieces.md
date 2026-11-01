# src/puzzle/Pieces.tsx

Visual puzzle (Skládačka) parts, no state. Wiring: [PuzzleView.md](PuzzleView.md). Styles: [Pieces.module.md](Pieces.module.md).

Pieces are colored by `Group` (token `--g-*`, name in `cs.puzzle.groups`), defined in [../shared/sed/commands.md](../shared/sed/commands.md).

## Components
| Export | Props | Behavior |
|---|---|---|
| `Piece` | `ButtonHTMLAttributes` + `group`, `letter`, `name`, `params?: string[]`, `selected?` | button: command letter (mono), Czech name, white param chips; `aria-pressed={selected}`; rest props (click, drag) spread on button |
| `Block` | `name`, `params?`, `selected?`, `children?`, `headProps?` (button), `innerProps?`, `jawProps?` (divs) | C-shaped block (`struct` color): head button with `{`, left arm + inner area with children, bottom jaw with `}`; the three prop sets carry select/drag/drop handlers |
| `DropGap` | `HTMLAttributes<div>` | dashed piece-shaped gap with `cs.puzzle.dropHere` |
| `PaletteGroup` | `group`, `children` | palette section: color swatch + group name heading, pieces full width |
| `Canvas` | `HTMLAttributes<div>` | dotted-grid canvas; with children wraps them in a stack, without children shows `cs.puzzle.emptyCanvas`; rest props (drop target, keys) on the canvas div |
| `Settings` | `group`, `letter`, `name`, `explain`, `children?`, `canMoveUp`, `canMoveDown`, `onUp?`, `onDown?`, `onDuplicate?`, `onRemove?` | selected piece settings: colored head (letter, bold name, explanation with capitalized first letter), body (children fields), actions Nahoru (icon `up`), Dolů (icon `chevron`), Duplikovat (`copy`), Smazat (`trash`, danger, right-aligned) |
| `SettingsEmpty` | — | `cs.puzzle.noSelection` text |
| `PuzzleWindow` | `palette`, `canvas`, `settings`, `script`, `onClose?` | window: header ("Skládačka" + close IconButton, shortcut Esc), 3 columns (palette `<aside>` \| canvas \| settings `<aside>`), footer "Výsledný skript" + live `script` |

Used by [PuzzleView.md](PuzzleView.md) and the catalog. `Group` type comes from [../shared/sed/commands.md](../shared/sed/commands.md).
