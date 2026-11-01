# src/shared/components/choices.ts

- `choices<T extends string>(labels: Record<T, string>): Choice<T>[]` — maps a `cs` label object to `{ value: key, label }[]` in key order, for `Tabs`, `Select` and `ChoicePills` (`Choice` from [Controls.md](Controls.md)).
- Example: `choices(cs.speeds)` → `[{value:'slow',label:'Pomalu'}, …]`.

Users: [../../debugger/TopBar.md](../../debugger/TopBar.md), debugger zones ([../../debugger/zones/ScriptZone.md](../../debugger/zones/ScriptZone.md), [../../debugger/zones/InputZone.md](../../debugger/zones/InputZone.md), [../../debugger/zones/DebuggerZone.md](../../debugger/zones/DebuggerZone.md)), [../../puzzle/PuzzleView.md](../../puzzle/PuzzleView.md).
