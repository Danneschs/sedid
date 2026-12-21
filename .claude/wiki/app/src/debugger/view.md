# src/debugger/view.ts

Pure functions that compute what the debugger components show from a sed run (the debugger's counterpart of [../guide/frames.md](../guide/frames.md)). Used by [useDebugger](useDebugger.md), [Terminal](components/Terminal.md) (`entryLines`, `terminalText`) and [DebuggerPage](../pages/DebuggerPage.md) (`shareLog`). `Texts` type from [../cs.md](../cs.md). Types from [types.md](types.md), [../shared/sed/types.md](../shared/sed/types.md) and `Recorded` from [../shared/sed/record.md](../shared/sed/record.md). Tests: [view.test](../../tests/view.test.md).

## Constants
- `STEP_WINDOW = 50`: most steps an expanded cycle lists at once (a `b`/`t` loop can run thousands of steps in one cycle).

## Functions

| Function | Behavior |
|---|---|
| `toRun(recording, step, breakpoints, expanded): Run` | `step` = index into `recording.steps` (0 = first); needs at least one step. `current` = `steps[step]` plus `total` = step count and `printed` = `recording.output` between the previous step's `output` (0 for the first) and this one's. Result `expanded` = `expanded` plus the current cycle (always open). `cycles`: one `CycleRows` per recording cycle; collapsed = `steps: []`, hidden 0; expanded = at most `STEP_WINDOW` steps: in the current cycle a window with the current step about in the middle (clamped to the cycle), in other cycles from the first step; `hiddenBefore` / `hiddenAfter` = steps left out. `program` and `breakpoints` pass through. |
| `terminalEntry(command, result: Recorded): TerminalEntry` | `refusal` → `{ command, output: "", refusal }`. Otherwise `output` = `recording.output`, or sed's raw stdout when there is no recording (bad script, `--help`); `error` = stderr when not empty; `shell: true` when `recording.shell`; `notice` (`steps` = recorded steps, 0 without a recording): `tooLarge` when the stdout cap cut the run, else `limit` when the step limit did, else `noInput` when no step read a line. |
| `entryLines(entry, t: Texts): EntryLine[]` | the lines the terminal shows under a command, in order, each `{ kind: "out" \| "error" \| "dim", text }`: `out` = `output` without one trailing newline (also when empty for a stepped entry, so a step changes only text); `error` = `error` without one trailing newline; `error` = `t.terminal.refusals[refusal]`; `error` = `t.notices.text.runFailed` + space + `failed`; `dim` = the notice (`t.terminal.notices.noInput`, or `t.terminal.notices[kind](steps)`); `dim` = `t.terminal.shell` when `shell`; `dim` = `(` + `t.terminal.stepping(step, total)` + `)` (+ space + `t.output.nothingToStep` when there is no output) for a stepped entry. Used by [Terminal](components/Terminal.md) and `terminalText`. |
| `terminalText(entries, t: Texts): string` | the terminal as plain text for the copy button: per entry `$ ` + `command`, then the texts of its `entryLines`; empty lines dropped, joined by `\n`. |
| `shareLog(terminal): { command, log }` | what a share link carries from the terminal: `command` = the command of the stepped entry, else of the last one (`""` for an empty terminal), run again by the link; `log` = the other entries, in order. |
| `steppingEntry(entry, recording, step): TerminalEntry` | the entry of the run being stepped: `output` = `recording.output` up to `steps[step].output`, `stepping` = `{ step: step + 1, total }`. |
