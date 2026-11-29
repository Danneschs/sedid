# src/puzzle/blockSpecs.ts

The single table of commands the puzzle offers. Adding a command = one entry here plus its texts in [../cs.md](../cs.md) (`commands`, `argLabels`). Types: [blockSpec.md](blockSpec.md).

## Private helpers
- `escapePart(text)`: `/` → `\/`, newline → `\n` (GNU sed reads `\n` as newline in regex and replacement). Backslashes are not escaped: the user writes regex syntax directly.
- `keepFlags(text)`: removes every char not in `g p i I m M e 0-9`. The `w` flag is not allowed (it would need a file name).

## Export `blockSpecs`
`{ … } satisfies Partial<Record<Command, BlockSpec>>` — keys must be sed commands; each value made by `defineBlock`.

| Command | Params (key → label) | Code |
|---|---|---|
| `s` | `pattern` → `cs.argLabels.s.pattern` (Hledaný vzor) · `replacement` → `…replacement` (Náhrada) · `flags` → `…flags` (Příznaky), `validate: keepFlags` | `s/<escapePart(pattern)>/<escapePart(replacement)>/<flags>`; empty pattern gives `s//…/` (sed reuses the last regex, or fails if none) |

Used by [SedBlocks.md](SedBlocks.md) (`sedBlocks = new SedBlocks(blockSpecs)`).
