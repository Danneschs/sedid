# src/puzzle/blockSpecs.ts

The single table of commands the puzzle offers: all 34 commands of [../shared/sed/commands.md](../shared/sed/commands.md), plus the extra blocks (`extraSpecs`: addresses and custom code). Adding a command = one entry here plus its texts in [../cs.md](../cs.md) and [../en.md](../en.md) (`commands`, `argLabels`, `guide.reference.syntax`; optionally `guide.reference.examples`). Labels are [ParamLabel](blockSpec.md) functions `(t) => t.argLabels.…`, so blocks take the current language's texts. Types: [blockSpec.md](blockSpec.md).

## Private helpers
| Helper | Behavior |
|---|---|
| `escapePart(text, regex = false)` | for an s part or a `/regex/` address: an unescaped `/` → `\/`, a lone `\` at the end → `\\` (it would escape the closing `/`), newline → `\n` (GNU sed reads `\n` as newline). Escape pairs (`\/`, `\\`, `\.`) stay as typed: the user writes regex syntax. With `regex` (the s pattern, the address pattern) a bracket expression (`bracketEnd`, [regex.md](../shared/sed/regex.md)) stays as typed too: `[^/]` must not become `[^\/]`, which also matches a backslash. `a\` → `a\\`, `\/` → `\/`, `x\\/` → `x\\\/` |
| `escapeChars(text)` | for `y`: doubles `\` first (characters are literal), then `escapePart` |
| `keepDigits(text)` | keeps only digits |
| `keepLine(text)` | `keepDigits`, then leading zeros removed (line `0` is a sed error) |
| `keepLineOrLast(text)` | `$` when the text ends with `$` (the last character typed wins: `2$` → `$`, `$5` → `5`), else `keepLine` |
| `withEnd(from, to)` | `from,to`, or `from` when `to` is `""` |
| `wrap(address, body, not = "FALSE")` | `<address>{<body>}`, with `!` between them when `not` is `"TRUE"` and the address is non-empty (a bare `!{` runs on no line): braces even around one command, because some take no address (`:`, `#`) or only one (`q`, e.g. `2,3q` is an error but `2,3{q}` works) |
| `except` | shared `ParamSpec` `not`, label `cs.puzzle.except`, `field: "check"` (value `"TRUE"`/`"FALSE"`): the address blocks run their inner blocks on every line but the addressed ones |
| `keepLabel(text)` | removes blanks, newlines, `;`, `}` and `#` (they end a label in GNU sed; [fromScript.md](fromScript.md) `label()` reads by the same rule) |
| `withArg(cmd, arg)` | `cmd arg`, or just `cmd` when `arg` is `""` |
| `plain(cmd)` | spec without params, code = `cmd` |
| `withNumber(cmd, label: ParamLabel)` | param `n` (`keepDigits`), code `withArg(cmd, n)` |
| `jump(cmd, label)` | param `label` with `field: "label"` (menu of the `:` blocks' labels), code `withArg(cmd, label)`; empty label = jump to script end |
| `text(cmd, label)` | param `text`, `endsLine`, code `cmd text` |
| `file(cmd, label, field: ParamField)` | param `file` edited as `field`, `endsLine`, code `cmd file` |

## Export `blockSpecs`
`{ … } satisfies Record<Command, BlockSpec>` — every command must have an entry (a missing one is a compile error).

| Command | Params (key, label source) | endsLine | Code |
|---|---|---|---|
| `s` | `pattern`, `replacement`, `flags` (`field: "flags"`, the flags popup) — `cs.argLabels.s.*` | — | `s/<escapePart(pattern, true)>/<escapePart(replacement)>/<flags>`; empty pattern gives `s//…/` (sed reuses the last regex, or fails) |
| `y` | `source`, `target` — `cs.argLabels.y.*` | — | `y/<escapeChars(source)>/<escapeChars(target)>/`; unequal lengths are reported by sed |
| `a` `i` `c` | `text` (helper `text`) | yes | `a text` (empty text → sed error "expected \ after a, c or i") |
| `p` `P` `=` `F` `h` `H` `g` `G` `x` `n` `N` `d` `D` `z` | none (helper `plain`) | — | the command letter |
| `l` | `n` ← `argLabels.l.width` (`withNumber`) | — | `l` / `l 5` |
| `q` `Q` | `n` ← `argLabels.q/Q.exitCode` (`withNumber`) | — | `q` / `q 3` |
| `b` `t` `T` | `label` (`jump`, picked from the `:` blocks) | — | `b` / `b top` |
| `:` | `name` (`keepLabel`) | — | `:name` |
| `r` `R` | `file` (helper `file`, `"file"`: picked from the debugger's files) | yes | `r vstup.txt` |
| `w` `W` | `file` (helper `file`, `"text"`: typed) | yes | `w out.txt` |
| `e` | `command` | yes | `e` (runs the pattern space as a command) / `e date` |
| `{` | none, `body: true` | — | `wrap("", body)` = `{<body>}`, e.g. `{s/a/b/;p}` |
| `#` | `text` | yes | `# text` — the space keeps `#n` on the first line from acting as `-n` |
| `v` | `version` (keeps digits and `.`) | — | `v` / `v 4.2` |

## Export `type ExtraKind`
`keyof Texts["puzzle"]["extras"]` = `line | range | pattern | last | raw`: blocks that are not one sed command; the texts of each kind (name, tooltip, field labels) are `cs.puzzle.extras[kind]`.

## Export `extraSpecs`
`{ … } satisfies Record<ExtraKind, BlockSpec>`. The address blocks (`line`, `range`, `pattern`, `last`) have `body: true`: the blocks inside run only on the lines the address picks. An empty field leaves the address out (the block then only groups, like `{ }`). `raw` (custom code) holds a piece of script the blocks cannot express, written as it is ([fromScript.md](fromScript.md) makes it for such commands).

| Kind | codeLabel | Params (key, initial, validate) | Code |
|---|---|---|---|
| `line` | `N` | `n` ← `extras.line.number`, `"1"`, `keepLine`; `not` (`except`) | `wrap(n, body, not)`, e.g. `3{s/a/b/;p}`, `3!{d}` |
| `range` | `N,M` | `from` ← `extras.range.from`, `"1"`, `keepLine`; `to` ← `extras.range.to`, `"$"`, `keepLineOrLast`; `not` (`except`) | `wrap(from && withEnd(from, to), body, not)`: `2,${q}`; no `from` → `{…}`; no `to` → `2{…}` |
| `pattern` | `/…/` | `pattern` ← `extras.pattern.pattern`; `flags` ← `argLabels.s.flags`, `field: "addressFlags"` (the flags popup with `I` and `M`); `not` (`except`) | `wrap(pattern && /<escapePart(pattern, true)>/<flags>, body, not)`, e.g. `/a\/b/{d}`, `/x/I!{d}`; no pattern → no flags either |
| `last` | `$` | `not` (`except`) | `wrap("$", body, not)` |
| `raw` | `…` | `code` ← `extras.raw.code`; `endsLine` (it may hold a command that reads to the end of the line, `a`, `r`, `w`…; a newline is a valid separator anyway) | the code as typed |

Used by [SedBlocks.md](SedBlocks.md) (`sedBlocks = new SedBlocks(blockSpecs, extraSpecs)`). [fromScript.md](fromScript.md) builds blocks with the same keys and field names (`not: "TRUE"` for a negated address).
