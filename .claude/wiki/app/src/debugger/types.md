# src/debugger/types.ts

Types of the data the debugger UI shows. The UI only reads them; [useDebugger](useDebugger.md) fills them from a sed run. Texts are not part of the data: the UI composes them from [../cs.md](../cs.md). `SedFile`, `Step` and `Snapshot` come from [../shared/sed/types.md](../shared/sed/types.md), `ShellError` from [../shared/sed/shell.md](../shared/sed/shell.md).

| Type | Shape | Meaning |
|---|---|---|
| `FileNameError` | `"empty" \| "slash" \| "taken"` | why a file name was refused: blank, not a plain name in /work (slash, `.` or `..`), or used by another tab; texts in `cs.files.errors`; [FileTabs](components/FileTabs.md) shows it under the tab |
| `TerminalNotice` | `"limit" \| "tooLarge" \| "noInput"` | muted line under a run: the step limit or the stdout cap cut it, or it read no input line; texts in `cs.terminal.notices` |
| `TerminalEntry` | `{ command, output, error?, refusal?, failed?, notice?, stepping? }` | one command typed into the terminal: the command line as typed, sed's stdout (for the run being stepped: output up to the current step), sed's stderr, `refusal: ShellError` when the line was not run, `failed` = the error message when sed-wasm did not load or sed crashed (shown after `cs.notices.text.runFailed`), `notice: { kind: TerminalNotice, steps }` (steps the run recorded), and `stepping: { step, total }` on the entry being stepped |
| `CycleRows` | `{ n, size, steps: Step[], hiddenBefore, hiddenAfter }` | a cycle as the step list shows it: collapsed = no steps; expanded = at most a window of its steps (`hiddenBefore` / `hiddenAfter` = steps of the cycle left out before / after the window) |
| `Run` | `{ program: string[], breakpoints: number[], expanded: number[], cycles: CycleRows[], current: Snapshot }` | a run being stepped: commands as sed parsed and printed them, breakpoint indexes into `program`, cycles shown expanded (the current one plus those expanded by hand), step list rows from `toRun` in [view](view.md) |
| `DebuggerView` | `{ terminal, prompt, files, activeFile, speed, playing, busy, run: Run \| null }` | everything the page shows (`useDebugger`'s `view`); `speed` in steps per second; `busy` = sed is running; `run: null` = nothing has run yet |
