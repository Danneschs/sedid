# src/puzzle/blocks.ts

Blockly setup for the puzzle: locale, block definitions, toolbox and theme. Imports `blockly/core` (no library blocks) and `blockly/msg/cs`.

## Side effects on import
- `Blockly.setLocale(blockly/msg/cs)`: Blockly's own texts (context menu, trash can, delete) in Czech. These texts come from Blockly, not from [../cs.md](../cs.md).
- `Blockly.common.defineBlocksWithJsonArray` registers the block types below.
- Registers extension `sed_s_flags` (only if not registered yet; Vite hot reload re-runs the module and Blockly throws on a duplicate).

## Block types

| Type | Message | Fields | Connections | Style | Tooltip |
|---|---|---|---|---|---|
| `sed_s` | `commandName('s')` (Nahradit), label `s` (class `sedCode`, mono font), then `argLabels.s` labels each before its field: Hledaný vzor, Náhrada, Příznaky | `PATTERN`, `REPLACEMENT`, `FLAGS` — `field_input`, default `""`, spellcheck off | previous + next statement (stackable, any statement block) | `edit` | `s: ` + `commandExplain('s')` |

- `sed_s_flags` extension: validator on `FLAGS` removes every char not in `g p i I m M e 0-9` (private constant `sFlags`). The `w` flag is not allowed (it would need a file name).
- Labels come from [../shared/sed/commands.md](../shared/sed/commands.md) (`commandName`, `commandArgs`, `commandExplain`).

## Exports
- `toolbox: Blockly.utils.toolbox.ToolboxDefinition` = `{ kind: 'flyoutToolbox', contents: [{ kind: 'block', type: 'sed_s' }] }` — flyout without categories.
- `sedidTheme(): Blockly.Theme` — on first call reads tokens with `getComputedStyle(document.documentElement)` and calls `Blockly.Theme.defineTheme('sedid', …)`; later calls return the cached theme. Values:
  - `blockStyles.edit.colourPrimary` = `--g-edit`
  - `componentStyles`: workspace bg `--surface`, flyout bg `--sunken` (opacity 1), scrollbar `--rule-strong`
  - `fontStyle`: family `--font-ui`, weight 500, size 11

Used by [BlocklyWorkspace.md](BlocklyWorkspace.md). Code generation: [generator.md](generator.md).
