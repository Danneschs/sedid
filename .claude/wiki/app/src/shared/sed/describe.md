# src/shared/sed/describe.ts

Turns one program entry, as sed's debug printer wrote it, into data a sentence is built from (the sentence itself comes from the UI side, not from here). Pure, no UI text. Bracket sets via [regex.md](regex.md) (`bracketEnd`). Tests: [../../../tests/describe.test.md](../../../tests/describe.test.md).

## Types
| Type | Shape | Meaning |
|---|---|---|
| `RegexPart` | `text {text}` \| `start` \| `end` \| `any` \| `newline` \| `set {items, negated}` \| `repeat {part, min, max}` \| `group {parts}` \| `or {options: RegexPart[][]}` \| `backref {n}` \| `raw {text}` | one piece of a regex; `set.items` = single characters, ranges (`a-z`), POSIX class names (`digit`); `max: null` = no upper limit; `raw` = a construct not explained (`\b`, `\w`, …), kept as written |
| `RegexDesc` | `RegexPart[] \| null` | `null` = the empty regex (sed reuses the last regex) |
| `ReplPart` | `text {text}` \| `match` \| `group {n}` \| `raw {text}` | one piece of an s replacement: `&` = match, `\N` = group, `\U \L \u \l \E` raw |
| `CommandDetail` | `{ address?: {regex, negated}, s?: {regex, replacement, global, nth?, icase, print}, y?: {from, to} }` | what a command does with its arguments |

## `describeCommand(code, letter, extended): CommandDetail | null`
- `code` is trimmed at the start (commands in a `{` block are indented).
- **Address**: only a single regex address `/re/[I][M][!] ` → `address`; a range (`,` after it) → `null`; a line-number address before a command other than s/y → `null`, before s/y it is skipped.
- **Printed regex** (address and s): ends at the first `/` not escaped; sed prints a real backslash doubled and `/` as `\/`, so the source is unescaped (`\\`→`\`, `\/`→`/`, `\n`→newline, `\t`, `\a`, `\f`, `\v`, `\r`). Empty source → `null`.
- **Regex parsing** (private `RegexReader`, recursive descent): alternation (`|` in ERE, `\|` in BRE), groups (`(`/`\(`), quantifiers `*` (literal at the start of a BRE sequence), `+`/`\+`, `?`/`\?`, `{m}`, `{m,}`, `{m,n}` (`\{…\}` in BRE; malformed → literal); `^` an anchor in ERE or at the start of a BRE sequence; `$` an anchor in ERE or at the end of a BRE sequence (before `\)`/`\|`); `.`; a newline; `[…]`; `\1`–`\9` → `backref`; an escaped special character → literal; any other escape → `raw`. Adjacent literals merge into one `text`; a quantifier after a text run splits off its last character.
- **s**: `s/<regex>/<replacement>/<flags>`; the replacement is printed raw, so it ends at the last `/` whose suffix matches `^[gpeimM0-9]*(w.*)?$`. Flags: `g` → `global`, digits → `nth`, `i`/`I` → `icase`, `p` → `print`; `e`, `m` and `w file` are ignored. Replacement: `&` → match, `\digit` → group, `\n` → newline text, `\U \L \u \l \E` → raw, `\x` → text `x`. Known limit (`shortcut:` comment): a literal `&` or `\N` (written `\&`, `\\1`) reads as a reference, because sed prints the replacement raw.
- **y**: sed prints its slashes raw, so the text between `y/` and the final `/` is split in two halves of equal length around a `/`; otherwise no `y`.
- Returns `null` when neither `address`, `s` nor `y` was found.

Used by [recording.md](recording.md) (`detail` of command events) and the debugger's `programRows` ([../../debugger/view.md](../../debugger/view.md)); tested by [describe.test](../../../tests/describe.test.md).
