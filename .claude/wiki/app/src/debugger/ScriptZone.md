# src/debugger/ScriptZone.tsx

Script zone: text editor, entry to the puzzle, recipes and saved scripts.

## `ScriptZone({ state, actions, headProps }: ZoneProps)`
- `Panel` ([../components/Panel.md](../components/Panel.md)) title `cs.zones.script`, collapsed from `layout.collapsed.script`, toggle → `toggleZone('script')`, `headProps`, `dragHint`, `extras` = `Tabs` of `cs.scriptModes` → `setScriptMode`.
- Body `Stack gap=12 grow`:
  - If `state.scriptError`: error `Message` with `cs.script.errorAt(line, message)`; when the editor is shown (`text`/`blocks` mode) it has a "Přejít na řádek" button calling `focusLine`.
  - `ScriptBody`.
- `editorRef` (textarea ref) shared with the editor.

## `ScriptBody` (private) — by `state.scriptMode`
| Mode | Content |
|---|---|
| `text` | `CodeEditor` (value `script`, `onChange` → `setScript`, `errorLine` = `scriptError?.line`, placeholder, grow) |
| `blocks` | primary Button "Otevřít skládačku" (icon `puzzle`) → `openPuzzle`, then the same editor (script text stays visible so the user learns syntax) |
| `recipes` | `ItemList` of recipes (title, script as detail) with "Vložit recept" button → `insertRecipe(id)` (aria-label includes title); empty → `EmptyNote cs.script.noRecipes` |
| `library` | Button "Uložit skript" (icon `save`) → `saveScript`; `ItemList` of saved scripts with "Načíst skript" → `loadScript(id)` and trash IconButton → `removeScript(id)`; empty → `EmptyNote cs.script.emptyLibrary` |

## `focusLine(ref, line)` (private)
Focuses the textarea and puts the caret at the start of 1-based `line` (offset = length of preceding lines + newline). View-only; logic is unaware.

Components: [../components/CodeEditor.md](../components/CodeEditor.md), [../components/Controls.md](../components/Controls.md), [../components/Layout.md](../components/Layout.md), [../components/List.md](../components/List.md), [../components/Message.md](../components/Message.md).
