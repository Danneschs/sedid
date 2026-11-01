# src/debugger/initial.ts

Default state and no-op actions ([types.md](types.md)).

## `emptyState: DebuggerState`
State right after opening the app — nothing typed, nothing run:

| Field | Value |
|---|---|
| `script`, `input` | `''` |
| `scriptMode` / `inputMode` / `outputMode` | `'text'` / `'text'` / `'toStep'` |
| `options.flags` | all `false` except `sandbox: true` |
| `options.encoding` | `'utf8'` |
| `speed`, `playing` | `'medium'`, `false` |
| `breakpoints`, `notices`, `recipes`, `library`, `files` | `[]` |
| `run`, `scriptError` | `null` |
| `layout.columns` | `[['script','input'], ['debugger'], ['steps']]` |
| `layout.widths` | `[1.1, 1.4, 0.75]` |
| `layout.heights` | all `1` |
| `layout.collapsed` | all `false` |
| `optionsCollapsed`, `aboutOpen` | `false` |
| `puzzle` | `{ open: false, nodes: [], selectedId: null }` |

## `noopActions: DebuggerActions`
Every action is `() => {}`. Comment: logic replaces them later, the UI does not change. Used by the catalog to render views without behavior.

Users: [useDebugger.md](useDebugger.md) (`emptyState`), [../catalog/Catalog.md](../catalog/Catalog.md) and [../catalog/sample.md](../catalog/sample.md).
