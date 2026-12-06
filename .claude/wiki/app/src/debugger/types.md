# src/debugger/types.ts

Types of the data the debugger UI shows. The UI only reads them. Texts are not part of the data: the UI composes them from [../cs.md](../cs.md). Used by [sample.md](sample.md).

| Type | Shape | Meaning |
|---|---|---|
| `Speed` | `keyof cs.speeds` (`slow \| medium \| fast`) | playback speed |
| `StepTag` | `keyof cs.steps.tags` (`pattern \| hold \| output \| skipped`) | marker of a step in the step list |
| `TerminalEntry` | `{ command, output, error?, stepping? }` | one command typed into the terminal: the command line as typed, sed's stdout (for the run being stepped: output up to the current step), sed's stderr, and `stepping: { step, total }` on the entry being stepped |
| `SedFile` | `{ name, text }` | virtual file in the files panel |
| `SourceLine` | `{ file, line }` | where an input line lies in the files, line from 1 |
| `StepEvent` | `{ kind: "read", line }` \| `{ kind: "command", command, code, skipped }` \| `{ kind: "endCycle" }` | what a step did; `command` is a `Command` from [../shared/sed/commands.md](../shared/sed/commands.md), `code` the command as sed printed it (e.g. `1!G`), `skipped` = its address did not match |
| `Step` | `{ n, event, tags: StepTag[] }` | row of the step list, `n` counts from 1 over the whole run |
| `Cycle` | `{ n, steps: Step[] }` | steps of one sed cycle |
| `Snapshot` | `{ step, total, cycle, line, source, event, command?, pattern, hold, patternChanged, holdChanged }` | sed state after the current step; `line` = sed's line number (as addresses and `=` see it, counted across files); `source` = where that line lies in the file tabs or `null`; `command` = index into `Run.program` (command steps only) |
| `Run` | `{ program: string[], breakpoints: number[], cycles, current: Snapshot }` | a run being stepped: commands as sed parsed and printed them, breakpoint indexes into `program` |
| `DebuggerView` | `{ terminal, prompt, files, activeFile, speed, playing, run: Run \| null }` | everything the page shows; `run: null` = nothing has run yet |
