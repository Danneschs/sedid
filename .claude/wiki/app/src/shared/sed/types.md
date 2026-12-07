# src/shared/sed/types.ts

Data types shared by the sed engine and its consumers (the debugger now, the guide later). Texts are not part of the data: the UI composes them from [../../cs.md](../../cs.md). Used by [../../debugger/types.md](../../debugger/types.md), [../../debugger/sample.md](../../debugger/sample.md) and the debugger components.

| Type | Shape | Meaning |
|---|---|---|
| `StepTag` | `keyof cs.steps.tags` (`pattern \| hold \| output \| skipped`) | marker of a step in the step list |
| `SedFile` | `{ name, text }` | virtual file in the files panel |
| `SourceLine` | `{ file, line }` | where an input line lies in the files, line from 1 |
| `StepEvent` | `{ kind: "read", line }` \| `{ kind: "command", command, code, skipped }` \| `{ kind: "endCycle" }` | what a step did; `command` is a `Command` from [commands.md](commands.md), `code` the command as sed printed it (e.g. `1!G`), `skipped` = its address did not match |
| `Step` | `{ n, event, tags: StepTag[] }` | row of the step list, `n` counts from 1 over the whole run |
| `Cycle` | `{ n, steps: Step[] }` | steps of one sed cycle |
| `Snapshot` | `{ step, total, cycle, line, source, event, command?, pattern, hold, patternChanged, holdChanged }` | sed state after the current step; `line` = sed's line number (as addresses and `=` see it, counted across files); `source` = where that line lies in the file tabs or `null`; `command` = index into `Run.program` (command steps only) |
