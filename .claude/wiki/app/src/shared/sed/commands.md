# src/shared/sed/commands.ts

sed command set shared by the debugger and the puzzle: groups, the `Command` type and lookup helpers into the UI texts ([../../cs.md](../../cs.md), [../../en.md](../../en.md)). Imports only `type Texts` from `cs.ts` (no value import).

## Exports
- `type Group = 'edit' | 'print' | 'hold' | 'flow' | 'jump' | 'file' | 'struct'` — command group; in the puzzle each has a color token `--g-*` and a name in `puzzle.groups` of the texts.
- `palette` (`as const satisfies Record<Group, readonly string[]>`, display order):

| Group | Commands |
|---|---|
| `edit` | s y a i c |
| `print` | p P l = F |
| `hold` | h H g G x |
| `flow` | n N d D q Q z |
| `jump` | b t T : |
| `file` | r R w W e |
| `struct` | { # v |

All 34 commands of GNU sed 4.9. The closing `}` is not listed: it belongs to `{` (the puzzle's `{` block writes it).

- `type Command = (typeof palette)[Group][number]` — union of all 34 single-character commands above.
- `groups: Group[]` = `Object.keys(palette)` (order above).
- `groupOf(command): Group` — via a precomputed reverse map.
- `commandName(command, t: Texts)` = `t.commands[command][0]` (short name in the language of `t`).
- `commandExplain(command, t: Texts)` = `t.commands[command][1]` (lowercase explanation).

Users: [../../cs.md](../../cs.md) imports the `Command` and `Group` types (type only). [../../puzzle/SedBlocks.md](../../puzzle/SedBlocks.md) uses `palette`, `groups`, `groupOf`, `commandName`, `commandExplain` (block order, style, labels, tooltip). [../../pages/GuidePage.md](../../pages/GuidePage.md) uses `groups`, `palette`, `commandName`, `commandExplain` (command reference) with the texts of `useTexts()`. Every group has its `--g-*` color token.
