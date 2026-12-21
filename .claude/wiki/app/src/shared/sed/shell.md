# src/shared/sed/shell.ts

Lexer for the debugger terminal (plus its inverse for one word): splits a typed `sed ...` line into sed's arguments like a POSIX shell, or refuses it. Pure, no I/O, no UI text (refusal texts live in `cs.terminal.refusals`). Tested by [shell.test](../../../tests/shell.test.md).

## Exports

- `SHELL_ERRORS`: the list `["empty", "unclosedQuote", "notSed", "operator", "variable", "expansion", "trailingBackslash"] as const`; [session](../session.md) checks the `refusal` of a share link's log against it.
- `type ShellError` = `(typeof SHELL_ERRORS)[number]`: `"empty" | "unclosedQuote" | "notSed" | "operator" | "variable" | "expansion" | "trailingBackslash"`.
- `splitCommand(line): { args: string[] } | { error: ShellError }`: `args` are the words after `sed`.
- `quoteWord(word): string`: the inverse for one word: unchanged when it matches `^[\w./+,=:@%-]+$`, else in single quotes with each inner `'` written as `'\''` (`""` → `''`). Used by [PuzzleModal](../../pages/PuzzleModal.md) for the file name it appends.
- `splitCommand` and `ShellError` are also used by the puzzle's [sedCommand](../../puzzle/sedCommand.md) (a command turned into blocks).

## Rules

One pass over the line with states plain, single quote, double quote. The first error found wins; `notSed` and `empty` are decided after splitting.

- Words are separated by space and tab. A word exists from its first character or quote, so `''` is an empty word.
- Single quotes take everything literally. Double quotes take everything literally except `\"`, `\\`, `\$`, `` \` `` and backslash + newline (removed). Outside quotes `\` escapes the next character and backslash + newline continues the line.
- `#` at the start of a word (plain) starts a comment that ends the line.

| Error | Trigger |
|---|---|
| `empty` | no words (blank line or only a comment) |
| `unclosedQuote` | quote not closed at end of line |
| `notSed` | first word is not exactly `sed` |
| `operator` | unquoted `\|`, `&`, `;`, `<`, `>`, `(`, `)`, `` ` `` or newline |
| `variable` | `$` (plain or in double quotes) followed by a name character, `{`, `(`, one of `!?#$@*-` or a digit |
| `expansion` | plain `$'` or `$"`; `~` at the start of a word; plain `{` ... `,` ... `}` in one word; unescaped backtick inside double quotes |
| `trailingBackslash` | plain `\` as the last character |

A `$` followed by anything else (end, `/`, space) is literal.
