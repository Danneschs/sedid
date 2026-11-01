# src/puzzle/types.ts

Contract between the puzzle UI and its state. Types only, no runtime code.

| Type | Definition |
|---|---|
| `AddressKind` | keys of `cs.puzzle.addressKinds` → `'all' \| 'line' \| 'range' \| 'pattern' \| 'last'` ([../cs.md](../cs.md)) |
| `PuzzleNode` | `{ id; command: Command; addressKind; address; args: string[]; children? }` — `{` is a block with `children`; `address` as written in the script (e.g. `"1!"`, `"/^#/"`), ignored when `addressKind === 'all'`; `args` ordered per `cs.argLabels[command]` |
| `PuzzleState` | `{ nodes: PuzzleNode[]; selectedId: string \| null }` — the script text is derived (`toScript`), not stored |
| `PieceSource` | `{ from: 'palette'; command } \| { from: 'canvas'; id }` — new piece vs move |
| `DropTarget` | `{ parentId: string \| null; index }` — `null` = canvas root, else block id |
| `PuzzleProps` | `{ state: PuzzleState; actions: PuzzleActions }` |

`Command` from [../shared/sed/commands.md](../shared/sed/commands.md).

## `PuzzleActions`
`addPiece(command)` (palette click: insert after selected, else at end), `dropPiece(source, target)` (logic rejects a block into itself), `selectPiece(id | null)`, `setPieceAddress(id, kind, address)`, `setPieceArg(id, index, value)`, `movePiece(id, -1 | 1)`, `duplicatePiece(id)`, `removePiece(id)`.

Implemented by [usePuzzle.md](usePuzzle.md); defaults in [initial.md](initial.md).
