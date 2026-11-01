# src/debugger/components/StateBox.tsx

Value of one of sed's two states. Styles: [StateBox.module.md](StateBox.module.md).

## `StateBox({ kind, value, changed? })`
- `kind: 'pattern' | 'hold'` → title `cs.state[kind]` ("Pattern space" / "Hold space") and color family.
- `changed` → full colored border on white and a yellow "změněno" flag.
- Value in `<pre>` via `Visible` ([Visible.md](Visible.md)); empty value → grey "prázdný".

Used by [../zones/DebuggerZone.md](../zones/DebuggerZone.md).
