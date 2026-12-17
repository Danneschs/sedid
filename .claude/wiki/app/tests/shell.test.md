# tests/shell.test.ts

Vitest tests for [splitCommand and quoteWord](../src/shared/sed/shell.md): two `it.each` tables for `splitCommand`, one for `quoteWord`.

Accepted (`{ args }`): quoted and unquoted words, `-n '$p'`, extra spaces, `''` as an empty word, adjacent quotes joined (`'s/a/b/'"g"`), escapes in double quotes (`\"`, `\.` kept, `\$`), literal `$` before `/`, backslash-escaped space, backslash-newline inside single quotes and as continuation, `*`, `{p}`, `'{a,b}'` (quoted), `# comment` after a word, `#` inside a word.

Refused (`{ error }`):
- `empty`: `""`, whitespace, only a comment
- `unclosedQuote`: `'` and `"` left open
- `notSed`: `awk p`, `SED p`
- `operator`: `|`, `>`, `;`, `&`, newline, backticks
- `variable`: `$p`, `"$p"`, `${x}`, `"$1"`, `$!d`, `$(p)`
- `expansion`: `$'p'`, `$"p"`, `~/x`, `{a,b}`
- `trailingBackslash`: `sed p \`

`quoteWord`: each of `vstup.txt`, `a b.txt`, `it's`, `$x`, `~x`, `{a,b}`, `""`, `a;b`, `*.txt` reads back through `splitCommand("sed " + quoteWord(word))` as `{ args: [word] }`; `vstup-2.txt` stays unquoted.
