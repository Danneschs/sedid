# src/puzzle/blockSpec.ts

Types describing one puzzle block (one sed command or extra block: address, custom code), plus the block type name and body input name. No runtime code except the identity helper and these two. The table of specs: [blockSpecs.md](blockSpecs.md); turned into Blockly blocks by [SedBlocks.md](SedBlocks.md).

## Exports
- `type ParamLabel = (t: Texts) => string` — label of a block field, read from the texts of the current language (`t.argLabels…`, [../cs.md](../cs.md)); called by [SedBlocks](SedBlocks.md) when it defines the blocks for a language.
- `type ParamField = "text" | "flags" | "addressFlags" | "label" | "file" | "check"` — how a param is edited on the block: text input, the flags popup with the flags of `s` or of a `/regex/` address ([FlagsField.md](FlagsField.md)), a menu of the `:` blocks' labels, a menu of the debugger's files, a checkbox (value `"TRUE"` or `"FALSE"`) ([SedBlocks.md](SedBlocks.md) builds the fields).
- `type ParamSpec` — one field on a block (its value is always text):
  - `label: ParamLabel` — label written on the block before the field.
  - `initial?: string` — starting field text, `""` when omitted.
  - `field?: ParamField` — how it is edited; `"text"` when omitted.
  - `validate?: (text) => string` — cleans typed text of a `"text"` field; the returned text is what the field keeps (attached as Blockly field validator).
- `type BlockSpec<P extends string = string>`:
  - `params: Record<P, ParamSpec>` — fields by key, in command-syntax order (object key order = order on the block). The key is also the Blockly field name.
  - `endsLine?: boolean` — the command reads its text to the end of the line; the generator appends `\n` to its code, so the next command goes on a new line instead of after `;`.
  - `body?: boolean` — the block holds inner blocks (`{ }` and the address blocks); their code is passed to `code` as `body`.
  - `codeLabel?: string` — code label at the start of the block; the command itself when omitted (address blocks show their syntax, e.g. `N,M`).
  - `code(values: Record<P, string>, body: string): string` — sed code of the block from its field values; `body` is `""` without `body: true`. Declared with method syntax so a spec with concrete keys is assignable to `BlockSpec<string>` (method params are bivariant).
  - Name, tooltip and color are not in the spec: a command takes them from [../shared/sed/commands.md](../shared/sed/commands.md), an extra block from `cs.puzzle.extras` and the `struct` group ([SedBlocks.md](SedBlocks.md)).
- `defineBlock<P>(spec: BlockSpec<P>) => spec` — identity; infers `P` from `params`, so `code` gets typed values (`v.pattern`; a typo is a compile error).
- `blockType(key: string)` = `` `sed_${key}` `` (key = command or extra kind, the keys of [blockSpecs.md](blockSpecs.md)) — the only place block type names are made. Used by [SedBlocks.md](SedBlocks.md) and [fromScript.md](fromScript.md).
- `BODY_INPUT = "BODY"` — name of the statement input holding the inner blocks of a `body` block. Used by [SedBlocks.md](SedBlocks.md) and [fromScript.md](fromScript.md).
