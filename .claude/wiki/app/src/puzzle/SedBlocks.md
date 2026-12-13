# src/puzzle/SedBlocks.ts

The only module that talks to Blockly (`blockly/core`, no library blocks). Turns [blockSpecs.md](blockSpecs.md) into Blockly blocks, a code generator, a toolbox and a theme.

## Side effects on import
- `Blockly.setLocale(blockly/msg/cs)`: Blockly's own texts (context menu, trash can) in Czech; these come from Blockly, not from [../cs.md](../cs.md).
- Creates `sedBlocks` (below), which registers all blocks in `Blockly.Blocks` and the generator.

## Private
- `CODE_CLASS = 'sedCode'` — CSS class of the command code label; styled in [BlocklyWorkspace.module.md](BlocklyWorkspace.module.md).
- `BODY_INPUT = 'BODY'` — name of the statement input of a `body` block.
- `blockType(command)` = `` `sed_${command}` `` — the only place block type names are made.
- `codeLabel(text)` — `field_label` JSON with class `sedCode` (command code, closing `}`).

## `class SedBlocks`
- `constructor(specs: Partial<Record<Command, BlockSpec>>)`:
  - private `commands`: commands that have a spec, in `palette` order ([../shared/sed/commands.md](../shared/sed/commands.md));
  - `register` for each;
  - builds `toolbox`;
  - sets the generator's `scrub_`: appends the next block in the stack (unless `thisOnly`), separated by `;`, or by nothing when the code already ends with `\n` (an `endsLine` command). E.g. `s/a/b/;a text\np`.
  - sets `generator.INDENT = ''`: inner blocks of `{ }` are not indented.
- `readonly toolbox: ToolboxInfo` — `{ kind: 'flyoutToolbox', contents: [{ kind: 'block', type: blockType(cmd) }, …] }`.
- `theme(): Blockly.Theme` — on first call reads tokens via `getComputedStyle(document.documentElement)` and calls `Blockly.Theme.defineTheme('sedid', …)`; cached afterwards.
  - `blockStyles`: one style per group that has blocks (style name = `Group`), `colourPrimary` = token `--g-<group>`. Only used groups, because Blockly rejects an empty color (a group without a token).
  - `componentStyles`: workspace bg `--surface`, flyout bg `--sunken` (opacity 1), scrollbar `--rule-strong`.
  - `fontStyle`: family `--font-ui`, weight 500, size 11.
- `script(workspace: Blockly.Workspace): string` — `workspaceToCode(...).trim()`: top-level stacks on separate lines (Blockly joins them with `\n`), `""` for an empty workspace; disabled blocks skipped by Blockly.
- private `register(command, spec)`:
  - Block JSON generated from the spec: `message0` = `commandName(command) %1 <label> %2 <label> %3 …`; `args0` = `codeLabel(command)`, then one `field_input` per param (`name` = param key, `text` = `initial ?? ''`, spellcheck off); `previousStatement`/`nextStatement: null` (stacks with any statement block); `style` = `groupOf(command)`; `tooltip` = `<command>: <commandExplain(command)>`.
  - With `spec.body`: `message1` = `input_statement` `BODY`, `message2` = `codeLabel('}')` (closing row).
  - `Blockly.Blocks[type] = { init() { jsonInit(json); setValidator(p.validate) on each param that has one } }`.
  - `generator.forBlock[type]` = reads every param field by key (`getFieldValue(key)`), body = `statementToCode(block, 'BODY')` (or `""`), returns `spec.code(values, body)` + `\n` when `spec.endsLine`.

## Other exports
- `sedBlocks = new SedBlocks(blockSpecs)` — the instance used by the app.
- `shellCommand(script: string): string` — `sed '<script>'` with every `'` replaced by `'\''`.

Used by [BlocklyWorkspace.md](BlocklyWorkspace.md) (`sedBlocks.toolbox`, `theme()`, `script()`) and [../pages/PuzzleModal.md](../pages/PuzzleModal.md) (`shellCommand`).
