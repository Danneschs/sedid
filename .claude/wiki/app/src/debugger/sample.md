# src/debugger/sample.ts

Example `DebuggerState` for the catalog; also the reference for what a real logic-produced state should look like.

## `sampleState: DebuggerState`
`emptyState` ([../debugger/initial.md](../debugger/initial.md)) overridden with:

| Field | Value |
|---|---|
| `script` / `input` | `demoScript` / `demoInput` ([../debugger/demo.md](../debugger/demo.md)) |
| `breakpoints` | `[3]` |
| `run` | `demoRun(6)` (stopped at step 6: `1!G` in cycle 2) |
| `notices` | `[{ id: 'stale', code: 'stale' }]` |
| `recipes` | built-in `recipes` ([../debugger/recipes.md](../debugger/recipes.md)) |
| `puzzle` | `open: false`, `selectedId: 'g'`, nodes: `G` (line `1!`), `h`, block `{` (pattern `/^#/`) containing `s` (args `a`,`b`,`g`) and `p`, then `d` (addressKind `last`, address `$!`) |

Used by [../pages/CatalogPage.md](../pages/CatalogPage.md).
