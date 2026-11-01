# src/puzzle/PuzzleView.tsx

Puzzle (Skládačka) block editor. Shown in a modal by [../pages/PuzzleModal.md](../pages/PuzzleModal.md). Builds on the visual parts in [Pieces.md](Pieces.md), drag in [usePieceDrag.md](usePieceDrag.md), tree logic in [model.md](model.md).

## `PuzzleView({ state, actions, onClose? }: PuzzleProps & { onClose? })`
Catalog renders it directly with sample data.
- `drag = usePieceDrag(actions)`; `found = locate(puzzle.nodes, puzzle.selectedId)`.
- `PuzzleWindow` with `script = toScript(nodes)` (live text in footer), close button → `onClose`:
  - **palette**: per group in `groups` a `PaletteGroup`; per command a `Piece` (letter, `commandName`), click → `addPiece(cmd)`, `drag.sourceProps({ from: 'palette', command })`.
  - **canvas**: `Canvas` as drop target — only a drop directly on the empty canvas area (`e.target === e.currentTarget`) means "append to root"; otherwise keep the last place. `onKeyDown`: `Delete` with a selection → `removePiece(selectedId)`. Renders `Pieces` when there are nodes or a drag target (so the gap shows on an empty canvas).
  - **settings**: `PieceSettings` for the selected node (`canMoveUp = index > 0`, `canMoveDown = index < siblings.length - 1`) or `SettingsEmpty`.

## `Pieces` (private, recursive)
Props `{ nodes, parentId, selectedId, actions, drag }`. For each node at index `i` (`before = {parentId, i}`, `after = {parentId, i+1}`):
- `gapAt(i)`: a `DropGap` when `drag.target` equals `{parentId, i}`; the gap itself is a target that keeps its place (`pick → null`). Also a gap after the last node.
- Common: `name = commandName`, `params` = non-empty `[address (unless 'all'), ...args]`, `selected`; click → `selectPiece(id)`; `drag.sourceProps({ from: 'canvas', id })`.
- `{` → `Block`: head is source + target (upper half → before the block, lower half → inside at index 0); inner area target (only on its own empty area) → end of block's children; jaw target → after the block; children rendered recursively with `parentId = node.id`.
- other → `Piece` (group by `groupOf`, letter = command) with target upper half → before, lower half → after.

## `PieceSettings` (private)
`Settings` header (group color, letter, name, `commandExplain`), actions up/down → `movePiece(id, ∓1)`, duplicate → `duplicatePiece`, remove → `removePiece`. Body:
- `ChoicePills` "Na které řádky" of `cs.puzzle.addressKinds` → `setPieceAddress(id, kind, node.address)`.
- If kind ≠ `all`: mono `Field` "Adresa" → `setPieceAddress(id, kind, value)`.
- One mono `Field` per `commandArgs(command)` label → `setPieceArg(id, i, value)`.

Components: [Field.md](Field.md); texts via [../shared/sed/commands.md](../shared/sed/commands.md) and [../shared/components/choices.md](../shared/components/choices.md).
