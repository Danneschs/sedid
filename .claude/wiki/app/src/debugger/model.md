# src/debugger/model.ts

Pure UI state transformations: zone layout and the puzzle piece tree, plus pieces → script text. No React, no texts, so it can be checked standalone ([model.check.md](model.check.md)). All functions are immutable (return new arrays/objects; unchanged input returned as-is on no-op).

## Zone layout
- `moveZone(layout, zone, target, side): Layout`
  - `zone === target` → returns the same `layout` object.
  - Removes `zone` from its column; drops columns that became empty together with their `widths` entry.
  - `left`/`right`: inserts a new column `[zone]` before/after the target's column with width `1`.
  - `before`/`after`: inserts `zone` above/below `target` in the target's column.

## Piece tree
- `type Located = { node; parentId: string | null; siblings: PuzzleNode[]; index }`
- `locate(nodes, id, parentId = null): Located | undefined` — depth-first search; `id === null` → `undefined`.
- `updateNode(nodes, id, change)` — replaces the matching node anywhere with `change(node)`.
- `removeNode(nodes, id)` — removes the node (and its subtree) anywhere.
- `insertNode(nodes, target: DropTarget, node)` — inserts at `target.index` in root (`parentId null`) or in the children of block `parentId`.
- `contains(node, id)` (private) — node is `id` or has it as descendant.
- `moveNode(nodes, id, target)` — not found → same `nodes`; target inside the moved node (block into itself/descendant) → same `nodes`. `target.index` refers to the tree **before** removal (as the drop gap shows it); when moving within the same list to a later index it is decremented by 1.
- `shiftNode(nodes, id, -1 | 1)` — moves one place among siblings via `moveNode`; out of range or not found → same `nodes`.
- `cloneNode(node, newId)` — deep copy with fresh ids for the node and all children.

## Pieces → script
- `toScript(nodes, indent = '')` — one command per line, joined with `\n`; block contents indented by two spaces per level.
- `pieceToText(n, indent)` (private), with `addr = addressKind === 'all' ? '' : address` and `[a, b, c] = args` (default `''`):

| Command | Output |
|---|---|
| `{` | `${addr}{\n<children>\n<indent>}`; empty block → `${addr}{\n<indent>}` |
| `s` | `${addr}s/${a}/${b}/${c}` |
| `y` | `${addr}y/${a}/${b}/` |
| `:` | `:${a}` (labels never get an address) |
| `#` | `#${a}` (no address) |
| other | `${addr}${cmd} ${a}` if `a` non-empty, else `${addr}${cmd}` |

Example: `1!G\ns/a/b/g\n/^#/{\n  b konec\n}\n:konec`.

Users: [useDebugger.md](useDebugger.md), [PuzzleSheet.md](PuzzleSheet.md) (`locate`).
