# src/puzzle/fieldMenus.ts

Pure values of the puzzle's select fields (no Blockly): the s flags text and dropdown options. Used by [FlagsField.md](FlagsField.md) (flags) and [SedBlocks.md](SedBlocks.md) (menus). Tests: [../../tests/fieldMenus.test.md](../../tests/fieldMenus.test.md).

## Exports
- `FLAGS = ["g", "i", "m", "e", "p"] as const` — the s flags the puzzle offers, in the order they are written (and listed in the popup); `e` before `p`, so `p` prints the line after the command ran (`pe` would print it before, the sed manual advises `ep`). `I`/`M` are left out (same as `i`/`m`), `w` too (needs a file name).
- `type Flag` — one of `FLAGS`.
- `parseFlags(text: string): { flags: Flag[]; nth: string }` — `I` → `i`, `M` → `m`; `flags` = offered flags present in the text, in `FLAGS` order; `nth` = all digits joined, leading zeros removed (`"0"` → `""`, sed rejects occurrence 0); other characters dropped. `"gI2x"` → `{ flags: ["g","i"], nth: "2" }`.
- `formatFlags(flags: readonly Flag[], nth: string): string` — each flag once in `FLAGS` order, then the digits of `nth` without leading zeros. `(["p","g","p"], "02")` → `"gp2"`, `(["p","e"], "")` → `"ep"`.
- `menuOptions(values: readonly string[], current: string): [string, string][]` — Blockly dropdown options `[text, value]` (both the value): values deduped in order, `""` dropped, `current` appended when non-empty and missing (a label or file that is gone stays selectable and shown).

## Private
- `occurrence(digits)` — strips leading zeros.
