# src/puzzle/usePuzzle.ts

State hook of the puzzle. Implements every `PuzzleActions` member ([types.md](types.md)) with the tree functions of [model.md](model.md). Called by [../pages/PuzzleModal.md](../pages/PuzzleModal.md), so the pieces survive closing the modal. Nothing is persisted.

## Private
- `newId = () => crypto.randomUUID()`.
- `newPiece(command)` — node with new id, `addressKind 'all'`, empty `address` and `args`, `children: []` for `{` (else `undefined`).
- `withPieces(s, nodes, selectedId = s.selectedId)` (inside the hook) — `{ nodes, selectedId }`.

## `usePuzzle(): { state, actions }`
`useState(emptyPuzzle)` ([initial.md](initial.md)); `actions` built once (`useMemo(..., [])`), all via functional `setState`.

| Action | Behavior |
|---|---|
| `selectPiece(id)` | `selectedId = id` |
| `addPiece(cmd)` | `newPiece(cmd)` inserted after the selected one (same parent) or at the end of the root; new node selected |
| `dropPiece(src, target)` | canvas source → `moveNode`, keeps it selected; palette source → `newPiece` inserted at target, selected |
| `setPieceAddress(id, kind, address)` | sets kind; address `''` for `all`, `'$'` for `last` when empty, else as given |
| `setPieceArg(id, i, value)` | `args` extended to length `max(len, i+1)` with `''`, index `i` set |
| `movePiece(id, dir)` | `shiftNode` |
| `duplicatePiece(id)` | `cloneNode` (new ids) inserted right after the original; copy selected; not found → unchanged |
| `removePiece(id)` | `removeNode`; selection kept only if it was another piece that still exists, else `null` |
