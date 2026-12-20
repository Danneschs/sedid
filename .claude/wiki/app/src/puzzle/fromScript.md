# src/puzzle/fromScript.ts

Turns a sed script into puzzle blocks: Blockly JSON state that `Blockly.serialization.workspaces.load` loads ([BlocklyWorkspace.md](BlocklyWorkspace.md) `load`). The script must be one sed accepted ([scriptCheck.md](scriptCheck.md)): the parser follows GNU sed 4.9's `compile.c` and does not report errors. Block types and the body input come from [blockSpec.md](blockSpec.md) (`blockType`, `BODY_INPUT`); field names are the param keys of [blockSpecs.md](blockSpecs.md). Tests: [../../tests/fromScript.test.md](../../tests/fromScript.test.md).

## Exports
- `type BlockState = { type; fields?: Record<string,string>; inputs?: Record<string, { block: BlockState }>; next?: { block: BlockState }; x?; y? }` — one block as Blockly serializes it.
- `type WorkspaceState = { blocks: { languageVersion: 0; blocks: BlockState[] } }` — a workspace with the blocks of one script as one stack.
- `blocksFromScript(script: string): WorkspaceState` — the commands as one stack at `x = y = ORIGIN`; no blocks for a script with only separators (`""`, ` ;\n`). A command the blocks cannot express becomes one custom code block (`raw`, [blockSpecs.md](blockSpecs.md)) with its text as written, address included, so the built script does the same.

## Mapping (private class `Parser`)
`list(inBraces)` skips ` \t\n;` between commands and reads until the end of the script or the `}` closing the current braces. Each command (`command()`):

| Script | Blocks |
|---|---|
| `# text` | `#` block, text without one leading space; `#n` as the very first line → `raw` (it is the `-n` option) |
| `{ … }` | `{` block with the inner blocks; with an address → the address block holding the inner blocks |
| address + command | the address block holding the command block |
| `= d D g G h H n N p P x z F` (`PLAIN`) | the command's block, no fields |
| `s/p/r/flags` (any delimiter) | `s` {`pattern`, `replacement` (custom delimiter turned into `/`, `toSlash`), `flags` as written (`[gpiImMe0-9]`)}; `raw` with the `w file` flag, a newline in a part, or `p` before `e` in the flags (the block writes `e` before `p`, which changes the order) |
| `y/src/dst/` | `y` {`source`, `target`} as typed characters (`literal`); `raw` when a set has an escape other than `\\`, `\/`, `\n` |
| `a`/`i`/`c` text | one-liner `a text` (leading blanks skipped) or `a\` + one line → block {`text`}; `raw` for an empty text, text starting with a blank after `a\`, or lines continued with `\` |
| `:label`, `b`/`t`/`T` [label] | {`name`} / {`label`}: up to whitespace, `;` or `}` |
| `r`/`R`/`w`/`W` file, `e` [command] | {`file`} / {`command`}: rest of the line |
| `l`/`q`/`Q` [n] | {`n`}: the digits |
| `v` [version] | {`version`}: up to whitespace, `;` or `}` |
| anything else | `raw` up to the next `;` or newline (not reached for a script sed accepted) |

Addresses (`address()`, `point()`): read whole even when kept as `raw`.

| Address | Block |
|---|---|
| `N` (`[1-9][0-9]*`) | `line` {`n`} |
| `$` | `last` |
| `/re/` or `\cREc` (no flags) | `pattern` {`pattern`: the regex between slashes, `toSlash`} |
| `N,M`, `N,$` | `range` {`from`, `to`} |
| any address followed by `!`; `0`, `first~step`, regex with `I`/`M`, `addr,+N`, `addr,~N`, a range with a regex | `raw` (the whole command) |

## Private
- `type Address` — `{ kind, fields }`, `"none"` or `"raw"`.
- `ORIGIN = 40` — x and y of the stack on the canvas.
- `PLAIN = new Set("=dDgGhHnNpPxzF")` — commands without arguments.
- `chain(blocks)` — links siblings into a stack (each the `next` of the one before); `undefined` for none.
- `block(key, fields?, body?)` — `{ type: blockType(key), fields?, inputs?: { BODY: { block: chain(body) } } }`.
- `Parser` helpers: `part(d)` (text up to the unescaped delimiter, consumed; escapes kept), `label()`, `toEol(from)` (to the newline, which is left for the separator skip), `while(re)`, `skip(chars)`.
- `toSlash(re, d)` — regex text between delimiter `d` rewritten for slashes: `\d` → `d`; unchanged for `d = "/"` (the block escapes a `/` itself).
- `literal(set)` — y characters as typed in the block: `\\` → `\`, `\/` → `/`, `\n` → newline; `null` for another escape.

Used by [../pages/PuzzleModal.md](../pages/PuzzleModal.md) (`blocksFromScript`, `WorkspaceState`) and [BlocklyWorkspace.md](BlocklyWorkspace.md) (`WorkspaceState`, type only).
