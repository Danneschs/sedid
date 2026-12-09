# src/debugger/types.ts

Types of the data the debugger UI shows. The UI only reads them. Texts are not part of the data: the UI composes them from [../cs.md](../cs.md). Used by [sample.md](sample.md). `SedFile`, `Cycle` and `Snapshot` (used in `Run` and `DebuggerView`) come from [../shared/sed/types.md](../shared/sed/types.md), as do the other step types.

| Type | Shape | Meaning |
|---|---|---|
| `TerminalEntry` | `{ command, output, error?, stepping? }` | one command typed into the terminal: the command line as typed, sed's stdout (for the run being stepped: output up to the current step), sed's stderr, and `stepping: { step, total }` on the entry being stepped |
| `Run` | `{ program: string[], breakpoints: number[], cycles, current: Snapshot }` | a run being stepped: commands as sed parsed and printed them, breakpoint indexes into `program` |
| `DebuggerView` | `{ terminal, prompt, files, activeFile, speed, playing, run: Run \| null }` | everything the page shows; `speed` in steps per second; `run: null` = nothing has run yet |
