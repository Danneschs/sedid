# src/shared/sed/commands.ts

sed command set shared by the debugger and the puzzle: groups, the `Command` type and lookup helpers into [../../cs.md](../../cs.md).

## Exports
- `type Group = 'edit' | 'print' | 'hold' | 'flow' | 'jump' | 'file' | 'struct'` — command group; in the puzzle each has a color token `--g-*` and a name in `cs.puzzle.groups`.
- `palette` (`as const satisfies Record<Group, readonly string[]>`, display order):

| Group | Commands |
|---|---|
| `edit` | s y a i c |
| `print` | p P l = |
| `hold` | h H g G x |
| `flow` | n N d D q Q z |
| `jump` | b t T : |
| `file` | r R w W e |
| `struct` | { # |

- `type Command = (typeof palette)[Group][number]` — union of all 32 single-character commands above.
- `groups: Group[]` = `Object.keys(palette)` (order above).
- `groupOf(command): Group` — via a precomputed reverse map.
- `commandName(command)` = `cs.commands[command][0]` (short Czech name).
- `commandExplain(command)` = `cs.commands[command][1]` (lowercase explanation).
- `commandArgs(command)` = `cs.argLabels[command] ?? []` (parameter labels).

Users: [../../cs.md](../../cs.md) imports the `Command` and `Group` types (type only). [../../puzzle/blocks.md](../../puzzle/blocks.md) calls `commandName`, `commandArgs`, `commandExplain`. `palette`, `groups`, `groupOf` are not called by any code. Of the `--g-*` color tokens only `--g-edit` exists.
