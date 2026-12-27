# src/puzzle/sedCommand.ts

Takes a sed command line apart for the puzzle: the script and the two options the puzzle can set (`-n`, `-E`). Pure, no UI text. Uses `splitCommand` and `type ShellError` from [../shared/sed/shell.md](../shared/sed/shell.md). Tests: [../../tests/sedCommand.test.md](../../tests/sedCommand.test.md).

## Exports
- `type PuzzleOptions = { quiet: boolean; extended: boolean }` — `-n` and `-E`. Used by [SedBlocks](SedBlocks.md) (`shellCommand`), [scriptCheck](scriptCheck.md) and [../pages/PuzzleModal.md](../pages/PuzzleModal.md) (the checkboxes).
- `type CommandRefusal = "option" | "noScript" | Exclude<ShellError, "notSed" | "empty">` — why a command cannot go to the puzzle: an option it cannot set, no script, or a shell refusal (`unclosedQuote`, `operator`, `variable`, `expansion`, `trailingBackslash`).
- `type ParsedCommand = { script, options: PuzzleOptions; dropped?: string[] } | { refusal: "option"; option: string } | { refusal: Exclude<CommandRefusal, "option"> }` — `option` is the refused option as written (`-i`, `--posix`).
- `parseCommand(line: string): ParsedCommand`:
  - trimmed line `""` → `{ refusal: "noScript" }`;
  - a line not matching `^sed(\s|$)` is a bare script: `{ script: <the line untrimmed, as written>, options: <extended false; quiet by the #n rule below> }` (blanks may matter: `#n` counts only at the very start, a text keeps its blanks);
  - else `splitCommand`; its error `empty`/`notSed` → `noScript`, any other error → `{ refusal: <that code> }`;
  - arguments, left to right:
    - `--` → when no `-e` script was seen, the next argument is the script (if none yet); stops reading;
    - `--expression=X` / `--expression X` → script `X` (missing → `""`);
    - an option in `DROPPED` (`-s`, `-u`, `--separate`, `--unbuffered`, `--debug`, also a letter `s`/`u` inside a cluster) → added to `dropped` once and left out;
    - other `--long`: `--quiet`, `--silent` → quiet; `--regexp-extended` → extended; anything else → `{ refusal: "option", option: <arg> }`;
    - `-xyz` (a cluster, length > 1): `n` → quiet, `E` or `r` → extended, `e` → the rest of the cluster, or the next argument, is a script (ends the cluster); any other letter → `{ refusal: "option", option: "-<letter>" }`;
    - any other argument (also a lone `-`): the first one is the script while no `-e` script was seen; the rest are files and are dropped (the puzzle runs on the debugger's tabs).
  - a script that starts with `#n` (`quietComment`; GNU sed takes any comment starting with `#n` at the very start of the script for `-n`, also `#nop` and `#n;p`, but not ` #n`) → quiet; the script itself is not changed ([fromScript.md](fromScript.md) leaves the plain `#n` line out);
  - result: with `-e` scripts → `{ script: <them joined with "\n">, options }`; else the positional script, or `{ refusal: "noScript" }` when there is none; `dropped` (in command order) is added only when an option was left out.

## Private
- `quietComment(script)` — whether the script starts with `#n`.
- `LONG: Record<string, string>` — `--quiet`/`--silent` → `n`, `--regexp-extended` → `E`.
- `DROPPED: Set<string>` — `-s`, `-u`, `--separate`, `--unbuffered`, `--debug`: options that do not change what the script does to a line (`-s` treats each file apart, its line numbers and `$`; the puzzle's command runs on one file), so the puzzle leaves them out and names them.

Used by [../pages/PuzzleModal.md](../pages/PuzzleModal.md) (`toBlocks`) and [fromScript.test](../../tests/fromScript.test.md).
