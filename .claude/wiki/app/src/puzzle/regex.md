# src/puzzle/regex.ts

Regex reading shared by the two directions of the puzzle: [fromScript.md](fromScript.md) (`part`, to find where an s part or an address regex ends) and [blockSpecs.md](blockSpecs.md) (`escapePart`, to leave a bracket expression unescaped). Pure, no UI text.

## Exports
- `bracketEnd(text: string, i: number): number` — index just past the bracket expression that starts at `i` (`text[i]` is `[`), read as GNU sed 4.9 reads it:
  - a `]` right after `[` or `[^` is literal;
  - `[:…:]`, `[.….]` and `[=…=]` end with their own closing pair (`:]`, `.]`, `=]`); an unclosed one runs to the end of the text;
  - inside the bracket the delimiter of an s command or an address does not end the regex (`s/[^/]*$//`).
  - returns `text.length` when the bracket is not closed.

Used by [fromScript.md](fromScript.md) and [blockSpecs.md](blockSpecs.md). Tested through [../../tests/fromScript.test.md](../../tests/fromScript.test.md) (no own test file).
