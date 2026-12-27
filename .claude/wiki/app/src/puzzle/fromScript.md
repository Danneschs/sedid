# src/puzzle/fromScript.ts

Turns a sed script into puzzle blocks: Blockly JSON state that `Blockly.serialization.workspaces.load` loads ([BlocklyWorkspace.md](BlocklyWorkspace.md) `load`). The script must be one sed accepted ([scriptCheck.md](scriptCheck.md)): the parser follows GNU sed 4.9's `compile.c` and does not report errors. Regex brackets are read with [regex.md](../shared/sed/regex.md) (`bracketEnd`). Block types and the body input come from [blockSpec.md](blockSpec.md) (`blockType`, `BODY_INPUT`); field names are the param keys of [blockSpecs.md](blockSpecs.md). Tests: [../../tests/fromScript.test.md](../../tests/fromScript.test.md).

## Exports
- `type BlockState = { type; fields?: Record<string,string>; inputs?: Record<string, { block: BlockState }>; next?: { block: BlockState }; x?; y? }` — one block as Blockly serializes it.
- `type WorkspaceState = { blocks: { languageVersion: 0; blocks: BlockState[] } }` — a workspace with the blocks of one script as one stack.
- `blocksFromScript(script: string): WorkspaceState` — the commands as one stack at `x = y = ORIGIN`; no blocks for a script with only separators (`""`, ` ;\n`). A command the blocks cannot express becomes one custom code block (`raw`, [blockSpecs.md](blockSpecs.md)) with its text as written, address included, so the built script does the same. A `#n` line at the very start (only blanks after it) is left out: it is the `-n` option, which [sedCommand.md](sedCommand.md) `parseCommand` sets.

## Mapping (private class `Parser`)
`list(inBraces)` skips ` \t\n;` between commands and reads until the end of the script or the `}` closing the current braces. Each command (`command()`):

| Script | Blocks |
|---|---|
| `# text` | `#` block, text without one leading space; so `#nfoo` at the very start of the script (`-n` too, set by `parseCommand`) keeps its text as `# nfoo` |
| `{ … }` | `{` block with the inner blocks; with an address → the address block holding the inner blocks |
| address + command | the address block holding the command block |
| `= d D g G h H n N p P x z F` (`PLAIN`) | the command's block, no fields |
| `s/p/r/flags` (any delimiter) | `s` {`pattern` (a bracket expression may hold the delimiter), `replacement` (custom delimiter turned into `/`, `toSlash`), `flags` (`[gpiImMe0-9]`, blanks between them dropped as GNU skips them)}; `raw` with the `w file` flag, a newline in a part, or `p` before `e` in the flags (the block writes `e` before `p`, which changes the order) |
| `y/src/dst/` | `y` {`source`, `target`} as typed characters (`literal`); `raw` when a set has an escape other than `\\`, `\/`, `\n` |
| `a`/`i`/`c` text, `e` command (`text()`) | one-liner `a text` (leading blanks skipped) or `a\` + one line → block {`text`} / {`command`}; the text ends at the first newline without a backslash before it (`\\` is an escaped backslash, not a continuation); `raw` for an empty text, a text starting with a blank or a backslash (the block writes `a text`, which would drop it), a text ending with a backslash, or lines continued with `\` |
| `e` alone | `e` {`command`: `""`} |
| `:label`, `b`/`t`/`T` [label] | {`name`} / {`label`}: up to a blank, newline, `;`, `}` or `#` (GNU `read_label`; the same rule as `keepLabel` in [blockSpecs.md](blockSpecs.md)) |
| `r`/`R`/`w`/`W` file | {`file`}: rest of the line |
| `l`/`q`/`Q` [n] | {`n`}: the digits |
| `v` [version] | {`version`}: read like a label; `raw` with characters other than digits and dots (the field would drop them) |
| anything else | `raw` up to the next `;` or newline; of the scripts sed accepts only `!#…` and `!}` get here |

Addresses (`address()`, `point()`): read whole even when kept as `raw`; blanks are skipped where GNU skips them: around the range comma (`1 , 3`), around `~` and after `+` (`2 ~ 3`, `2,+ 1`), before and between the regex flags (`/x/ I M`).

| Address | Block |
|---|---|
| `N` (`[1-9][0-9]*`) | `line` {`n`} |
| `$` | `last` |
| `/re/` or `\cREc` (not empty), maybe with the flags `I`, `M` | `pattern` {`pattern`: the regex between slashes, `toSlash`; brackets skipped when looking for the delimiter; `flags`: the flags as written without blanks, `""` for none (the field writes each once, `IM`)} |
| `N,M`, `N,$` | `range` {`from`, `to`}; `raw` before a `c` without `!` and braces (`2,4c X` prints its text once, at the range end; `2,4{c X}` would print it on every line) |
| any of the above followed by `!` (blanks allowed) | the same address block with field `not: "TRUE"` (the except box) |
| `!` without an address (the command runs on no line), `0`, `first~step`, the empty regex `//` (it reuses the last regex; the block would drop the address), `addr,+N`, `addr,~N`, a range with a regex | `raw` (the whole command, `!` included) |

## Private
- `type Address` — `{ kind, fields }`, `"none"` or `"raw"`; `fields` holds `not: "TRUE"` for a negated address.
- `ORIGIN = 40` — x and y of the stack on the canvas.
- `PLAIN = new Set("=dDgGhHnNpPxzF")` — commands without arguments.
- `chain(blocks)` — links siblings into a stack (each the `next` of the one before); `undefined` for none.
- `block(key, fields?, body?)` — `{ type: blockType(key), fields?, inputs?: { BODY: { block: chain(body) } } }`.
- `Parser` helpers: `part(d, regex = false)` (text up to the unescaped delimiter, consumed; escapes kept; with `regex` a bracket expression is skipped by `bracketEnd`), `text(c, field)` (the block of `a`, `i`, `c` or `e`, or `"raw"`), `label()`, `toEol(from)` (to the newline, which is left for the separator skip), `while(re)`, `skip(chars)`.
- `toSlash(part, d, replacement = false)` — a part between delimiter `d` rewritten for slashes: `\d` → `d`, except inside a bracket expression of a regex (`bracketEnd`), where `\d` is a backslash and `d` and stays (`s|[\|]|X|` → `s/[\|]/X/`); unchanged for `d = "/"` (the block escapes a `/` itself) and, for a `replacement`, for `d = "&"` (GNU keeps `\&` a literal `&`).
- `literal(set)` — y characters as typed in the block: `\\` → `\`, `\/` → `/`, `\n` → newline; `null` for another escape.

Used by [../pages/PuzzleModal.md](../pages/PuzzleModal.md) (`blocksFromScript`, `WorkspaceState`) and [BlocklyWorkspace.md](BlocklyWorkspace.md) (`WorkspaceState`, type only).
