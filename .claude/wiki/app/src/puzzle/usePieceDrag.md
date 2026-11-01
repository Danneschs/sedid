# src/puzzle/usePieceDrag.ts

HTML5 drag-and-drop of puzzle pieces. The drop position (gap) is view-only state; only the drop calls `actions.dropPiece`.

## `upperHalf(e: DragEvent<HTMLElement>): boolean`
Cursor is in the upper half of `e.currentTarget`.

## `usePieceDrag(actions) → { target, sourceProps, targetProps }`
- Refs `source` (`PieceSource`) and `shown` (`DropTarget`) — events arrive faster than renders; `target` state copies `shown` to render the gap.
- `sourceProps(src: PieceSource)` → `{ draggable: true, onDragStart, onDragEnd }`; start stops propagation (nested blocks), sets `effectAllowed` `'copy'` (palette) or `'move'` (canvas), `setData('text/plain','')` (Firefox), stores `source`; end resets.
- `targetProps(pick)` → `{ onDragEnter, onDragOver, onDrop }`:
  - `pick(e)` returns the `DropTarget` for the cursor position, or `null` = keep the last shown place (prevents the gap jumping back and forth).
  - enter/over: only while a piece drag is active; `preventDefault()` + `stopPropagation()`; updates target if `parentId` or `index` changed.
  - drop: `preventDefault()` + `stopPropagation()`; if source and target → `actions.dropPiece(source, target)`; reset.
- `type PieceDrag = ReturnType<typeof usePieceDrag>`.

Takes `PuzzleActions` ([types.md](types.md)). Used by [PuzzleView.md](PuzzleView.md) (`PuzzleView`, `Pieces`). Tree semantics of the drop: `moveNode`/`insertNode` in [model.md](model.md).
