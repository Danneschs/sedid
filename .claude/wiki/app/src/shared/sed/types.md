# src/shared/sed/types.ts

Data types shared by the sed engine and its consumers (the debugger now, the guide later). Texts are not part of the data: the UI composes them from [../../cs.md](../../cs.md). Used by [../../debugger/types.md](../../debugger/types.md), [../../debugger/useDebugger.md](../../debugger/useDebugger.md), the debugger components and the guide.

| Type | Shape | Meaning |
|---|---|---|
| `StepTag` | `keyof cs.steps.tags` (`pattern \| hold \| output \| skipped`) | marker of a step in the step list |
| `SedFile` | `{ name, text }` | virtual file in the files panel |
| `SourceLine` | `{ file, line }` | where an input line lies in the files, line from 1 |
| `DebugCommand` | `Command \| "}"` | commands the debugger shows: the shared table plus `}`, which belongs to the `{` block and is no command of its own |
| `StepEvent` | `{ kind: "read", line }` \| `{ kind: "command", command, code, skipped, noNextLine?, detail? }` \| `{ kind: "endCycle" }` | what a step did; `command` is a `DebugCommand` (`Command` from [commands.md](commands.md)) or `null` for a letter the debugger has no text for, `code` the command as sed printed it (e.g. `1!G`), `skipped` = its address did not match; `noNextLine?: "printed" \| "silent"` = an executed `n`/`N` found no next line, so the cycle ended there, with sed printing the pattern space (`printed`) or not (`silent`: `-n`, or `N` with `--posix`); absent otherwise; `detail?: CommandDetail` ([describe.md](describe.md)) = what the command does with its arguments (s, y, a regex address), absent when there is nothing to say |
| `Step` | `{ n, event, tags: StepTag[], command? }` (`command` = index into the program of a command step's command) | row of the step list, `n` counts from 1 over the whole run |
| `Cycle` | `{ n, steps: Step[] }` | steps of one sed cycle |
| `Snapshot` | `{ step, total, cycle, line, source, event, command?, pattern, hold, patternChanged, holdChanged, printed, change?, upcoming? }` | sed state after the current step; `printed` = what the step printed (`""` for none); `change?: { at, removed, added }` = an s step that changed the pattern space: the span at `at` of the previous pattern space it replaced and the new text; `upcoming?: { at, length }` = the span of this pattern space the next step (an s) will replace; `line` = sed's line number (as addresses and `=` see it, counted across files); `source` = where that line lies in the file tabs or `null`; `command` = index into `Run.program` (command steps only) |
| `StepState` | `Snapshot` without `total`, `printed`, `change` and `upcoming`, plus `output` | sed state after one step of a recording; `output` = length of `Recording.output` printed up to and including the step |
| `Recording` | `{ program, letters, extended, steps: StepState[], cycles: Cycle[], output, limit, shell }` | a whole run, built by [recording.md](recording.md); `shell` = an `e` command or `s///e` ran, so their output is the placeholder `$(command)` (the browser has no shell); `letters` = the command letter of each `program` entry (`:` for a label), index-aligned; `extended` = the run used extended regexes (`-E`/`-r`) |
