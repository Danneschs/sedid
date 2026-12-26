# src/puzzle/SedBlocks.ts

The only module that talks to Blockly (`blockly/core`, no library blocks). Turns [blockSpecs.md](blockSpecs.md) (commands and extra blocks: addresses, custom code) into Blockly blocks, a code generator, a toolbox and a theme.

## Side effects on import
- Creates `sedBlocks` (below), which registers the generator code of all blocks. The block definitions (`Blockly.Blocks`) and Blockly's locale are set later by `setLanguage`, because they carry texts.

## Imports
- `blockly/msg/cs` and `blockly/msg/en`: Blockly's own texts (context menu, trash can), private `BLOCKLY_MSG: Record<Lang, unknown>`; these come from Blockly, not from [../cs.md](../cs.md) / [../en.md](../en.md).
- `texts`, `type Lang` from [../shared/lang.md](../shared/lang.md); `blockType`, `BODY_INPUT` from [blockSpec.md](blockSpec.md); `type PuzzleOptions` from [sedCommand.md](sedCommand.md); `loadFiles` from [../shared/session.md](../shared/session.md); `menuOptions` from [fieldMenus.md](fieldMenus.md); `FLAGS_FIELD` from [FlagsField.md](FlagsField.md) (the import registers the field).

## Private
- `PaletteFlyout extends Blockly.VerticalFlyout` — the block box:
  - `getFlyoutScale()` returns `BLOCK_SCALE`, so zooming the canvas does not zoom the block box (Blockly default: the flyout follows the workspace scale);
  - `fixedWidth?: number` — width in px set by the user (undefined = Blockly's width that fits the widest block);
  - `reflowInternal_()` runs Blockly's reflow, then, when `fixedWidth` is set and differs, sets `width_ = fixedWidth`, `position()`, `targetWorkspace.resizeContents()`, `recordDragTargets()`. Blocks wider than the box are cut off at its edge.
- `paletteOf(workspace)` — `workspace.getFlyout()` cast to `PaletteFlyout`.
- `token(name)` — current value of a CSS custom property on `document.documentElement` (trimmed); used by `theme()` and `grid()`.
- `CODE_CLASS = 'sedCode'` — CSS class of the command code label; styled in [BlocklyWorkspace.module.md](BlocklyWorkspace.module.md).
- `NAME_CLASS = 'sedName'` — CSS class of the command name label; styled there too.
- `SEPARATOR` — `field_label` JSON `│` with class `sedSeparator`, between the command code and the name.
- `EXTRA_GROUP: Group = 'struct'` — palette group of the extra blocks (addresses hold blocks like `{ }`, custom code is script structure: same color, listed right before `{`).
- `type Entry` — one puzzle block: `key` (command or extra kind), `spec`, `group`, `name(t)`, `explain(t)` (commands: `commandName`/`commandExplain`; extra blocks: `t.puzzle.extras[kind].name/explain`).
- `codeLabel(text)` — `field_label` JSON with class `sedCode` (command code, closing `}`).
- `MenuField extends Blockly.FieldDropdown` — dropdown that keeps any text value, also one missing from its menu: Blockly loads a stack (undo, paste, duplicate) from the top, so `b end` gets its value before the `:end` block below it exists (a plain dropdown would reject it and fall back to the first item).
  - `doClassValidation_(value)` — a string is accepted as is, anything else → `null`;
  - `doValueUpdate_(value)` — sets `value_`, rebuilds the menu (`getOptions(false)`; `menuOptions` puts the current value in it), then Blockly's update, so the block shows the value.
- `MENU_FIELD = 'field_sed_menu'` — registered on import with `Blockly.registry.register(Type.FIELD, MENU_FIELD, MenuField, true)` (override allowed for Vite's hot reload).
- `LABEL_NAME = 'name'` — field of the `:` block holding its label.
- `paramField(name, p: ParamSpec, t: Texts)` — Blockly field JSON of one param by `p.field`:
  - `"text"` (default): `field_input` (`text` = `initial ?? ''`, spellcheck off);
  - `"check"`: `field_checkbox` (`checked` = `initial ?? 'FALSE'`; the field value is `"TRUE"`/`"FALSE"`);
  - `"flags"`, `"addressFlags"`: `{ type: FLAGS_FIELD, name, value: initial ?? '', texts: t.puzzle.flags, address: <field is "addressFlags"> }`;
  - `"label"`: `MENU_FIELD` whose options function (run on every opening, `this` = the field) gives `[t.puzzle.jumpToEnd, '']` then `menuOptions(<getFieldValue('name') of every sed_: block on the block's workspace>, current value)`; the default value is `''` (jump to the end);
  - `"file"`: `MENU_FIELD` over `menuOptions(<names of loadFiles(), or of t.startFiles when null or empty>, current value)`; the default value is the first file.

## `class SedBlocks`
- `constructor(specs: Partial<Record<Command, BlockSpec>>, extras: Partial<Record<ExtraKind, BlockSpec>> = {})`:
  - private `blocks: Entry[]`: per group in `palette` order ([../shared/sed/commands.md](../shared/sed/commands.md)) the commands that have a spec, with the extra entries first in `EXTRA_GROUP`;
  - `registerCode` for each;
  - builds `toolbox`;
  - sets the generator's `scrub_`: appends the next block in the stack (unless `thisOnly`), separated by `;`, or by nothing when the code already ends with `\n` (an `endsLine` command). E.g. `s/a/b/;a text\np`.
  - sets `generator.INDENT = ''`: inner blocks of `{ }` are not indented.
- `setLanguage(lang: Lang)` — does nothing when `lang` is the current one (private `lang`, initially unset); otherwise `Blockly.setLocale(BLOCKLY_MSG[lang])` and `defineBlock` for every entry with `texts[lang]`. Must run before a workspace is injected ([BlocklyWorkspace.md](BlocklyWorkspace.md) does). Definitions are global in Blockly, so it affects blocks created afterwards only.
- `readonly toolbox: ToolboxInfo` — `{ kind: 'flyoutToolbox', contents: [{ kind: 'block', type: blockType(key) }, …] }` in `blocks` order.
- `readonly plugins` — `{ flyoutsVerticalToolbox: PaletteFlyout }`, inject option `plugins`.
- `paletteWidth(workspace: WorkspaceSvg): number` — current block box width in px.
- `setPaletteWidth(workspace: WorkspaceSvg, width: number)` — sets `fixedWidth` and calls `reflow()`.
- `grid()` — inject option `grid`: `{ spacing: 24, length: 3, colour: --rule-strong, snap: false }` (small crosses on the canvas only, not in the flyout); tokens read on each call.
- `theme(): Blockly.Theme` — reads the tokens via `token()` on every call (each new workspace) and returns `Blockly.Theme.defineTheme('sedid', …)`, so the puzzle follows the current color scheme ([../shared/colorScheme.md](../shared/colorScheme.md)); not cached. The navbar switch is unreachable while the puzzle modal is open.
  - `blockStyles`: one style per group that has blocks (from `blocks`) (style name = `Group`), `colourPrimary` = token `--g-<group>`. Only used groups, because Blockly rejects an empty color (a group without a token).
  - `componentStyles`: workspace bg `--surface`, flyout bg `--sunken` (opacity 1), scrollbar `--rule-strong` (all scrollbars are hidden by CSS in [BlocklyWorkspace.module.md](BlocklyWorkspace.module.md)).
  - `fontStyle`: family `--font-ui`, weight 500, size 11.
- `script(workspace: Blockly.Workspace): string` — `blockToCode` of every top-level stack, joined with `\n`, without the one newline at the end that a command ending its line adds; `""` for an empty workspace; disabled blocks skipped by Blockly. Not `workspaceToCode`, which drops blanks before newlines: they can belong to a text (`a foo  `) or end it (`a foo\ `: without the blank the text would go on with the next line).
- private `defineBlock(entry, lang)` (`t = texts[lang]`, `code = spec.codeLabel ?? key`):
  - Block JSON generated from the spec: `message0` = `%1 %2 %3 <p.label(t)> %4 <p.label(t)> %5 …`; `args0` = `codeLabel(code)`, `SEPARATOR`, a `field_label` with `name(t)` and class `sedName`, then `paramField(key, p, t)` per param (`name` = param key) (code first, so the codes line up in a column in the block box); `previousStatement`/`nextStatement: null` (stacks with any statement block); `style` = `group`; `tooltip` = `<code>: <explain(t)>`.
  - With `spec.body`: `message1` = `input_statement` `BODY`, `message2` = `codeLabel('}')` (closing row).
  - `Blockly.Blocks[type] = { init() { jsonInit(json); setValidator(p.validate) on each param that has one } }` (only text params have one).
- private `registerCode(entry)` (no texts, once in the constructor):
  - `generator.forBlock[type]` = reads every param field by key (`getFieldValue(key)`), body = `statementToCode(block, BODY_INPUT)` (or `""`), returns `spec.code(values, body)` + `\n` when `spec.endsLine`.

## Other exports
- `BLOCK_SCALE = 1.1` — fixed zoom of the block box and starting zoom of the canvas.
- `sedBlocks = new SedBlocks(blockSpecs, extraSpecs)` — the instance used by the app.
- `shellCommand(script: string, options?: PuzzleOptions): string` — `sed [-n ][-E ]'<script>'` (`-n` when `options.quiet`, `-E` when `options.extended`) with every `'` replaced by `'\''`.

Used by [BlocklyWorkspace.md](BlocklyWorkspace.md) (`BLOCK_SCALE`, `sedBlocks.setLanguage()`, `toolbox`, `plugins`, `grid()`, `theme()`, `script()`, `paletteWidth()`, `setPaletteWidth()`) [../pages/PuzzleModal.md](../pages/PuzzleModal.md) (`shellCommand`) and the tests [fromScript.test](../../tests/fromScript.test.md) (`sedBlocks`, `shellCommand`), [sedBlocks.test](../../tests/sedBlocks.test.md).
