# src/debugger/commands.ts

sed command set grouped for the puzzle palette, the `Command` type and lookup helpers into [../cs.md](../cs.md).

## Exports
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
- `groups: Group[]` = `Object.keys(palette)` (order above). `Group` comes from [../components/puzzle/Puzzle.md](../components/puzzle/Puzzle.md).
- `groupOf(command): Group` — via a precomputed reverse map.
- `commandName(command)` = `cs.commands[command][0]` (short Czech name).
- `commandExplain(command)` = `cs.commands[command][1]` (lowercase explanation).
- `commandArgs(command)` = `cs.argLabels[command] ?? []` (parameter labels).

Users: [PuzzleSheet.md](PuzzleSheet.md), [describe.md](describe.md), [types.md](types.md), [../cs.md](../cs.md) (type only).
