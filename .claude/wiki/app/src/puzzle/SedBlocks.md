# src/puzzle/SedBlocks.ts

The only module that talks to Blockly (`blockly/core`, no library blocks). Turns [blockSpecs.md](blockSpecs.md) into Blockly blocks, a code generator, a toolbox and a theme.

## Side effects on import
- `Blockly.setLocale(blockly/msg/cs)`: Blockly's own texts (context menu, trash can) in Czech; these come from Blockly, not from [../cs.md](../cs.md).
- Creates `sedBlocks` (below), which registers all blocks in `Blockly.Blocks` and the generator.

## Private
- `PaletteFlyout extends Blockly.VerticalFlyout` — the block box:
  - `getFlyoutScale()` returns `BLOCK_SCALE`, so zooming the canvas does not zoom the block box (Blockly default: the flyout follows the workspace scale);
  - `fixedWidth?: number` — width in px set by the user (undefined = Blockly's width that fits the widest block);
  - `reflowInternal_()` runs Blockly's reflow, then, when `fixedWidth` is set and differs, sets `width_ = fixedWidth`, `position()`, `targetWorkspace.resizeContents()`, `recordDragTargets()`. Blocks wider than the box are cut off at its edge.
- `paletteOf(workspace)` — `workspace.getFlyout()` cast to `PaletteFlyout`.
- `token(name)` — current value of a CSS custom property on `document.documentElement` (trimmed); used by `theme()` and `grid()`.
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
- `readonly plugins` — `{ flyoutsVerticalToolbox: PaletteFlyout }`, inject option `plugins`.
- `paletteWidth(workspace: WorkspaceSvg): number` — current block box width in px.
- `setPaletteWidth(workspace: WorkspaceSvg, width: number)` — sets `fixedWidth` and calls `reflow()`.
- `grid()` — inject option `grid`: `{ spacing: 24, length: 3, colour: --rule-strong, snap: false }` (small crosses on the canvas only, not in the flyout); tokens read on each call.
- `theme(): Blockly.Theme` — reads the tokens via `token()` on every call (each new workspace) and returns `Blockly.Theme.defineTheme('sedid', …)`, so the puzzle follows the current color scheme ([../shared/colorScheme.md](../shared/colorScheme.md)); not cached. The navbar switch is unreachable while the puzzle modal is open.
  - `blockStyles`: one style per group that has blocks (style name = `Group`), `colourPrimary` = token `--g-<group>`. Only used groups, because Blockly rejects an empty color (a group without a token).
  - `componentStyles`: workspace bg `--surface`, flyout bg `--sunken` (opacity 1), scrollbar `--rule-strong` (all scrollbars are hidden by CSS in [BlocklyWorkspace.module.md](BlocklyWorkspace.module.md)).
  - `fontStyle`: family `--font-ui`, weight 500, size 11.
- `script(workspace: Blockly.Workspace): string` — `workspaceToCode(...).trim()`: top-level stacks on separate lines (Blockly joins them with `\n`), `""` for an empty workspace; disabled blocks skipped by Blockly.
- private `register(command, spec)`:
  - Block JSON generated from the spec: `message0` = `commandName(command) %1 <label> %2 <label> %3 …`; `args0` = `codeLabel(command)`, then one `field_input` per param (`name` = param key, `text` = `initial ?? ''`, spellcheck off); `previousStatement`/`nextStatement: null` (stacks with any statement block); `style` = `groupOf(command)`; `tooltip` = `<command>: <commandExplain(command)>`.
  - With `spec.body`: `message1` = `input_statement` `BODY`, `message2` = `codeLabel('}')` (closing row).
  - `Blockly.Blocks[type] = { init() { jsonInit(json); setValidator(p.validate) on each param that has one } }`.
  - `generator.forBlock[type]` = reads every param field by key (`getFieldValue(key)`), body = `statementToCode(block, 'BODY')` (or `""`), returns `spec.code(values, body)` + `\n` when `spec.endsLine`.

## Other exports
- `BLOCK_SCALE = 1.1` — fixed zoom of the block box and starting zoom of the canvas.
- `sedBlocks = new SedBlocks(blockSpecs)` — the instance used by the app.
- `shellCommand(script: string): string` — `sed '<script>'` with every `'` replaced by `'\''`.

Used by [BlocklyWorkspace.md](BlocklyWorkspace.md) (`BLOCK_SCALE`, `sedBlocks.toolbox`, `plugins`, `grid()`, `theme()`, `script()`, `paletteWidth()`, `setPaletteWidth()`) and [../pages/PuzzleModal.md](../pages/PuzzleModal.md) (`shellCommand`).
