# src/debugger/logic/model.ts

Pure UI state transformation of the debugger window: zone layout. No React, no texts, so it can be checked standalone ([model.check.md](model.check.md)). Immutable (returns new arrays/objects). The puzzle tree logic is in [../../puzzle/model.md](../../puzzle/model.md).

## Zone layout
- `moveZone(layout, zone, target, side): Layout`
  - `zone === target` → returns the same `layout` object.
  - Removes `zone` from its column; drops columns that became empty together with their `widths` entry.
  - `left`/`right`: inserts a new column `[zone]` before/after the target's column with width `1`.
  - `before`/`after`: inserts `zone` above/below `target` in the target's column.

Users: [../state/useDebugger.md](../state/useDebugger.md).
