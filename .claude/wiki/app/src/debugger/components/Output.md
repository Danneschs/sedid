# src/debugger/components/Output.tsx

Output area. The "Do kroku / Celý" switch and save/download actions live in the heading above it (in [../zones/DebuggerZone.md](../zones/DebuggerZone.md)). Styles: [Output.module.md](Output.module.md).

## `Output({ before, fresh?, empty })`
- `<pre>`; if both `before` and `fresh` are empty → shows `empty` text (UI font, grey).
- Else `before` via `Visible`, then `fresh` (output of the current step) inside a yellow `<mark>`, also via `Visible` ([Visible.md](Visible.md)).
