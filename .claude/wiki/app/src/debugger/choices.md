# src/debugger/choices.ts

- `choices<T extends string>(labels: Record<T, string>): Choice<T>[]` — maps a `cs` label object to `{ value: key, label }[]` in key order, for `Tabs`, `Select` and `ChoicePills` (`Choice` from [../components/Controls.md](../components/Controls.md)).
- Example: `choices(cs.speeds)` → `[{value:'slow',label:'Pomalu'}, …]`.

Users: [TopBar.md](TopBar.md), [ScriptZone.md](ScriptZone.md), [InputZone.md](InputZone.md), [DebuggerZone.md](DebuggerZone.md), [PuzzleSheet.md](PuzzleSheet.md).
