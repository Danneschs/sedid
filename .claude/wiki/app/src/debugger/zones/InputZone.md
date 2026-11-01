# src/debugger/zones/InputZone.tsx

Input zone: text for sed or virtual files.

## `InputZone({ state, actions, headProps }: ZoneProps)`
- `Panel` title `cs.zones.input`, collapse via `toggleZone('input')`, `headProps`, `dragHint`, `extras` = `Tabs` of `cs.inputModes` → `setInputMode`.
- `inputMode === 'text'` → `CodeEditor` (value `input`, `onChange` → `setInput`, placeholder, grow); else `Files`.

## `Files` (private)
- Hidden `<input type="file" multiple>` opened by Button "Přidat soubor" (icon `plus`); `onChange` → `actions.addFiles([...files])`, then resets the input value so the same file can be picked again.
- No files → `EmptyNote cs.input.noFiles` with the add button.
- Otherwise `Stack gap=12`: `ItemList` (name, size via `cs.input.size`) with trash IconButton → `removeFile(id)`, then the add button.
- Only metadata is kept in state (see [../state/useDebugger.md](../state/useDebugger.md)).

Components: [../components/Panel.md](../components/Panel.md), [../components/CodeEditor.md](../components/CodeEditor.md), [../../shared/components/List.md](../../shared/components/List.md), [../../shared/components/Controls.md](../../shared/components/Controls.md).
