# src/catalog/Catalog.tsx

Design-system catalog page (dev only, `/catalog.html`): the debugger window in several states plus every component on its own, all without behavior. Styles: [catalog.module.md](catalog.module.md).

## Module constants and helpers
- `colors: [token, role][][]` — three swatch groups (neutrals; accent/marker; sed states & stop/warn) with Czech role descriptions mirroring [../styles/theme.md](../styles/theme.md).
- `groupColors` — the seven `--g-*` tokens.
- `opt(...values)` — builds `Choice[]` with `label = value`.
- `token(name)` — reads the live token value from `getComputedStyle(document.documentElement)` so the catalog never shows different colors than the app.
- `Section({ title, note?, children })`, `Row({ label, children })` — private layout helpers.

## `Catalog()` sections (in order)
| Section | Content |
|---|---|
| Okno při krokování | `DebuggerView` with `sampleState` + `noopActions` |
| Prázdné okno | `DebuggerView` with `emptyState` |
| Sbalené zóny | `sampleState` with no notices, options collapsed, `script` and `steps` collapsed |
| Skládačka | `PuzzleContent` with `sampleState`; empty `Canvas`; canvas with pieces, `DropGap`, nested `Block` |
| Barvy | swatches with token name, live hex, role; group color chips |
| Písmo | type scale samples (hero, zone heading, body, label, state value, code) |
| Tlačítka | Button variants/sizes incl. disabled; IconButtons in a ButtonGroup and round ones |
| Přepínače, záložky, štítky | TogglePill, Select, Tabs, all Chip kinds, CodeChip, ContextPills |
| Zóny a zprávy | Panel with Tabs + ItemList, collapsed Panel, Rail; Message info/error/warn; EmptyNote |
| Krokování | Hero, StateBoxes (incl. invisible chars), Timeline with hidden counts, Program with breakpoints, Output with fresh part |
| Editor a pole | CodeEditor with error line 2, Field with hint, ChoicePills |

## Side effects / notes
- Each rendered `DebuggerView` registers its own global keydown listener ([../debugger/shortcuts.md](../debugger/shortcuts.md)); with `noopActions` keys do nothing besides `preventDefault`.
- Imports: all components, [../debugger/DebuggerView.md](../debugger/DebuggerView.md), [../debugger/initial.md](../debugger/initial.md), `PuzzleContent` from [../debugger/PuzzleSheet.md](../debugger/PuzzleSheet.md), [sample.md](sample.md).
