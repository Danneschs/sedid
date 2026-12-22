# src/shared/sed/describe.ts

Turns one program entry, as sed's debug printer wrote it, into data a sentence is built from (the sentence itself comes from the UI side, not from here). Pure, no UI text. Bracket sets via [regex.md](regex.md) (`bracketEnd`). Tests: [../../../tests/describe.test.md](../../../tests/describe.test.md).

## Types
| Type | Shape | Meaning |
|---|---|---|
| `RegexPart` | `text {text}` \| `start` \| `end` \| `any` \| `newline` \| `set {items, negated}` \| `repeat {part, min, max}` \| `group {parts}` \| `or {options: RegexPart[][]}` \| `backref {n}` \| `raw {text}` | one piece of a regex; `set.items` = single characters, ranges (`a-z`), POSIX class names (`digit`); `max: null` = no upper limit; `raw` = a construct not explained (`\b`, `\w`, …), kept as written |
| `RegexDesc` | `RegexPart[] \| null` | `null` = the empty regex (sed reuses the last regex) |
| `ReplPart` | `text {text}` \| `match` \| `group {n}` \| `raw {text}` | one piece of an s replacement: `&` = match, `\N` = group, `\U \L \u \l \E` raw |
| `CommandDetail` | `{ address?: {regex, negated, icase?}, s?: {regex, replacement, global, nth?, icase, print, multiline?}, y?: {from, to} }` | what a command does with its arguments; `address.icase` = the `I` flag (present only when set); `nth` with `global` = the n-th match and every later one; `multiline` = the `m` flag (present only when set) |

## `describeCommand(code, letter, extended): CommandDetail | null`
- `code` is trimmed at the start (commands in a `{` block are indented).
- **Address** `addr1[,addr2][!]` (private `addressEnd`: a printed regex with its `I`/`M` flags, a number, `n~m`, `$`, `+n`, `~n`): only a single regex address becomes `address` (`icase` from `I`); any other address (line numbers, a range, also one ending in a regex such as `0,/cats/`) gives `null` for a command other than s/y and is skipped before s/y.
- **Printed regex** (address and s): ends at the first `/` not escaped; sed prints a real backslash doubled and `/` as `\/`, so the source is unescaped (`\\`→`\`, `\/`→`/`, `\n`→newline, `\t`, `\a`, `\f`, `\v`, `\r`). Empty source → `null`.
- **Regex parsing** (private `RegexReader`, recursive descent): alternation (`|` in ERE, `\|` in BRE), groups (`(`/`\(`), quantifiers `*` (literal at the start of a BRE sequence or right after `^`), `+`/`\+`, `?`/`\?`, `{m}`, `{m,}`, `{m,n}`, `{,n}` = `{0,n}` (`\{…\}` in BRE; malformed or `{}` → literal); a quantifier with nothing before it is plain text (`\+a` → `+a`); `^` an anchor in ERE or at the start of a BRE sequence; `$` an anchor in ERE or at the end of a BRE sequence (before `\)`/`\|`); `.`; a newline; `[…]`; `\1`–`\9` → `backref`; an escaped special character → literal; any other escape → `raw`. Adjacent literals merge into one `text`; a quantifier after a text run splits off its last character.
- **s**: `s/<regex>/<replacement>/<flags>`; the replacement is printed raw, so it ends at the last `/` whose suffix matches `^[gpeimM0-9]*(w.*)?$`. Flags: `g` → `global`, digits → `nth`, `i`/`I` → `icase`, `p` → `print`, `m`/`M` → `multiline`; `e` and `w file` are ignored. Replacement: `&` → match, `\digit` → group, `\n` → newline text, `\U \L \u \l \E` → raw, any other `\x` → text `\x` (it was a literal backslash, printed raw). Known limit (`shortcut:` comment): a literal `&` or `\N` (written `\&`, `\\1`) reads as a reference and a literal backslash before `n` as a newline, because sed prints the replacement raw.
- **y**: sed prints its slashes raw, so the text between `y/` and the final `/` is split in two halves of equal length around a `/`; otherwise no `y`.
- Returns `null` when neither `address`, `s` nor `y` was found.

Used by [recording.md](recording.md) (`detail` of command events) and the debugger's `programRows` ([../../debugger/view.md](../../debugger/view.md)); tested by [describe.test](../../../tests/describe.test.md).

## `scriptCode(code): string`

A program entry as sed printed it, turned into the form a script writes: in the regex of a leading `/…/` address (both of a range `addr1,addr2`) and in the regex of an `s` (after the address, `!` and spaces), each printed pair `\\` becomes one `\`; `\/`, `\n` and other escapes stay (a script spells them the same way). Indentation, other addresses, the replacement (printed raw) and the flags are kept. Example: printed `s/^.*[[:digit:]]\\{3\\}x//` → `s/^.*[[:digit:]]\{3\}x//`. Uses the private `addressEnd`, `regexEnd`. Display only: `describeCommand` still gets sed's print.

Used by [recording.md](recording.md) (`code` of command events), the debugger's `programRows` (`code` of command rows) ([../../debugger/view.md](../../debugger/view.md)).
