# src/debugger/state/sample.ts

Example `DebuggerState` for the catalog; also the reference for what a real logic-produced state should look like.

## `sampleState: DebuggerState`
`emptyState` ([initial.md](initial.md)) overridden with:

| Field | Value |
|---|---|
| `script` / `input` | `demoScript` / `demoInput` ([demo.md](demo.md)) |
| `breakpoints` | `[3]` |
| `run` | `demoRun(6)` (stopped at step 6: `1!G` in cycle 2) |
| `notices` | `[{ id: 'stale', code: 'stale' }]` |
| `recipes` | built-in `recipes` ([recipes.md](recipes.md)) |

Used by [../../pages/CatalogPage.md](../../pages/CatalogPage.md).
