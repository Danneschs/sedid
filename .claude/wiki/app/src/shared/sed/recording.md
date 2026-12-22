# src/shared/sed/recording.ts

Turns a parsed trace ([trace](trace.md)) into the sed state after every step. Pure, no I/O. The debugger's stepping and the guide's player are built on it. Types: [types](types.md). Tested by [recording.test](../../../tests/recording.test.md) through [recordArgs](../../../tests/recordArgs.md).

## Exports

- `buildRecording(trace, before: SedFile[], after: SedFile[], extended = false): Recording`: `extended` = the run used `-E` (sed's debug output does not show it), copied to the result; `before` = the tabs as sed read them, `after` = files after the run (`SedResult.files`). One `StepState` per trace event, `cycles` for the step list, `output` = all text sed printed, `limit` and `shell` copied from the trace, `program` = `trace.program`, `letters` = `trace.letters`. No events gives empty `steps` and `cycles`.

## Rules

- **Step rows**: `{ n, event, tags }` plus `command` = the trace index `i` for a `cmd` record.
- **Event**: `read` → `{read, line}`; `cmd` → `{command, command: letters[i] if known else null, code: scriptCode(program[i]) ([describe](describe.md)), skipped, detail}` (`detail` = `describeCommand(program[i], letters[i], extended)` ([describe.md](describe.md)), computed once per program entry, left out when null); `end` → `endCycle`. Known letters: the palette commands plus `}` (`DebugCommand`). `command` index = `i`. An executed `n`/`N` whose `line` equals the previous record's `line` read no line (none was left: end of input, or of the file with `-s`/`-i`) and gets `noNextLine`: `"printed"` when the step printed something (`out` not empty: sed printed the pattern space), else `"silent"`.
- **Cycles**: a new one starts at a `read` and at a `cmd` right after an executed (not skipped) `D`. A `D` followed by `end` leaves the `end` in its cycle.
- **Pattern space**: `p` of the record, but `""` from an executed `d`, `c`, or `D` followed by `end`, until the next `read`. `hold` = `h`. `patternChanged`/`holdChanged` compare with the previous step (first step against `""`).
- **Tags** (order pattern, hold, output, skipped): changed pattern, changed hold, `out` not empty, `skip`.
- **output**: length of the output printed up to and including the step (`out` of the event is added before measuring; appended `a`/`r` text is already on the previous `end`, see trace).
- **File of a step**: `f` is taken from a record only if it is a `read` or its `line` differs from the previous record's `line` (`n`/`N` read a line); otherwise the step inherits the previous step's file. Reason: on a file's last line sed opens the next file to answer `$`, so later `cmd`/`end` records already carry the next name. When the file taken this way changes, base = `line − 1`; line in file = `line − base` (works without `-s`, with `-s`/`-i`, and for `N` across files).
- **source** is `null` when: file is `-` (stdin); the file is not in `before`; the line is outside `1..lines(before)`; the file's text differs in `after` (e.g. `-i`). The line count and the "differs in `after`" flag of every file in `before` are computed once, before the loop (a `Map` by name), so the work per step does not grow with the file size.
- `shortcut:` the same file named twice in a row keeps its base, so its second copy maps to a wrong or no line.
