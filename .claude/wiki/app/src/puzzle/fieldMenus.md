# src/puzzle/fieldMenus.ts

Pure values of the puzzle's select fields (no Blockly): the flags text (of `s` and of a `/regex/` address) and dropdown options. Used by [FlagsField.md](FlagsField.md) (flags) and [SedBlocks.md](SedBlocks.md) (menus). Tests: [../../tests/fieldMenus.test.md](../../tests/fieldMenus.test.md).

## Exports
- `FLAGS = ["g", "i", "m", "e", "p"] as const` — the s flags the puzzle offers, in the order they are written (and listed in the popup); `e` before `p`, so `p` prints the line after the command ran (`pe` would print it before, the sed manual advises `ep`). `I`/`M` are left out (same as `i`/`m`), `w` too (needs a file name).
- `ADDRESS_FLAGS = ["I", "M"] as const` — the flags of a `/regex/` address, only in upper case: `/re/i` would be the command `i`.
- `type Flag` — one of `FLAGS` or `ADDRESS_FLAGS`.
- `parseFlags(text: string, address = false): { flags: Flag[]; nth: string }` — for `s`: `I` → `i`, `M` → `m`; `flags` = offered flags present in the text, in `FLAGS` order; `nth` = all digits joined, leading zeros removed (`"0"` → `""`, sed rejects occurrence 0); other characters dropped. `"gI2x"` → `{ flags: ["g","i"], nth: "2" }`. With `address`: only `ADDRESS_FLAGS` (either case, returned in upper case) and `nth` always `""`; `"MgI2"` → `{ flags: ["I","M"], nth: "" }`.
- `formatFlags(flags: readonly Flag[], nth: string): string` — each flag once in the order of `FLAGS` or `ADDRESS_FLAGS`, then the digits of `nth` without leading zeros. `(["p","g","p"], "02")` → `"gp2"`, `(["p","e"], "")` → `"ep"`.
- `menuOptions(values: readonly string[], current: string): [string, string][]` — Blockly dropdown options `[text, value]` (both the value): values deduped in order, `""` dropped, `current` appended when non-empty and missing (a label or file that is gone stays selectable and shown).

## Private
- `occurrence(digits)` — strips leading zeros.
