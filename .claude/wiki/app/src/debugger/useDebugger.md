# src/debugger/useDebugger.ts

The debugger's state and logic: runs terminal commands through sed ([record](../shared/sed/record.md)), holds the files, the terminal and the run being stepped. Used only by [../pages/DebuggerPage.md](../pages/DebuggerPage.md). Computations live in pure modules: [view](view.md) (what the components show) and [files](files.md) (tab helpers).

## `useDebugger(initialFiles: SedFile[], startCommand?: string, initialLog: TerminalEntry[] = [], onRunStart?: () => void)`

`startCommand` (an example opened with the page) runs through `runCommand` once, after the first render; a ref `started` keeps it to one run even when StrictMode mounts twice in development. `initialLog` (the terminal of a share link) is the initial `entries`, so `startCommand` runs after it; the initial `history` is made of its commands as `runCommand` keeps it (no blank command, none twice in a row).

State, in three groups:
- files: `files`, `activeFile` (the first initial file), `opening: Opening | null` (opened files waiting for the user);
- terminal: `prompt`, `entries: TerminalEntry[]`, `history: string[]`, `back` (how far back in history the prompt is, 0 = a new line), `busy`;
- stepping: `stepped: { recording, entry } | null` (the run being stepped and the index of its terminal entry), `step` (index into `recording.steps`), `breakpoints`, `expanded` (cycles opened by hand), `playing`, `speed` (starts at 3).

No browser storage.

Returns:

| Key | Content |
|---|---|
| `view` | `DebuggerView`: `terminal` = entries with the stepped one replaced by `steppingEntry`, `prompt`, `files`, `activeFile`, `speed`, `playing`, `busy`, `run` = `toRun(...)` (`null` without a stepped run) |
| `controls` | ControlBar callbacks, see below |
| `terminal` | `onPromptChange` (sets the prompt, back to a new line), `onSubmit` (runs the prompt and clears it), `onClear` (`clearTerminal`), `onComplete` (sets the prompt to [complete](complete.md)`(prompt, file names)` when it is not null), `onHistory(-1 \| 1)` (↑ older, stops at the oldest; ↓ newer, past the newest to an empty prompt; ↓ on a new line does nothing) |
| `files` | `onSelect`, `onChange` (replaces a file's text), `onAdd` (empty file named `newFileName`, made active), `onRemove` (when it was active, the first remaining file becomes active), `onRename` (`nameError`, else renames and keeps it active), `onOpen(list: File[])` (opens files from the computer, below) |
| `onOpenAnswer(replace: boolean)` | the answer to `opening`: `true` adds `opening.taken` as tabs (replacing the tabs of the same names), `false` keeps the tabs; either way `opening` becomes `null` |
| `onToggleBreakpoint(index)` / `onToggleCycle(n)` | add or remove the index in `breakpoints` / the cycle in `expanded` |

### Running a command
Ignored while `busy`. Goes back to a new line in history and appends the command to `history` (not when blank or equal to the last one). `clear` and `cls` (`CLEAR_COMMANDS`, after trimming) do not go to sed: they clear the terminal (below). Otherwise sets `busy` and stops playback; the entry is `terminalEntry(command, await record(command, files))`. When sed ran: unless `tooLarge`, sed's files are merged into the tabs (`mergeFiles`); the run becomes the stepped one at step 0 with no hand-opened cycles and `onRunStart` is called, or none when it has 0 steps (the right side shows idle; no `onRunStart`); breakpoints are cleared when the program differs from the previous stepped one. A refusal keeps the stepped run. When `record` rejects (sed-wasm did not load, sed crashed) the entry is `{ command, output: "", failed: message }`.

### Clearing the terminal
`clearTerminal()` (the `clear`/`cls` commands and `terminal.onClear`): empties `entries`; the stepped run stays, its entry is kept as the only one and `stepped.entry` becomes 0.

### Controls
| Callback | Effect |
|---|---|
| `onRun` | runs the prompt when something is typed, else the last command in history again (on the current files); nothing without either |
| `onRestart` / `onStepBack` / `onStep` | step 0 / one back / one forward |
| `onSkipCycle` | first later step in a later cycle, or the last step |
| `onToBreakpoint` | first later step whose `command` index is in `breakpoints` (executed or skipped), or the last step |
| `onTogglePlay` | pause; or play, from step 0 when at the last step |
| `onSpeed` | sets steps per second |
| `onJump(n)` | step `n` counted from 1 (ControlBar slider, Steps rows) |

Every stepping callback stops playback; steps are kept inside the run. Playback: while `playing`, a `setTimeout(1000 / speed)` moves one step; reaching the last step stops it.

### Keyboard (window `keydown`, skipped when the event's default was prevented)
- Ctrl/⌘+Enter → `onRun` (in the terminal its own Enter handler runs first and prevents the default, so it runs once).
- With a stepped run: F10 → `onStep`, Shift+F10 → `onStepBack`, F5 → `onToBreakpoint` (default prevented, so F5 does not reload); F9 → toggles the breakpoint on `run.current.command`, only on a command step (on read and end-of-cycle steps F9 is left to the browser); on a label step (`run.program[i].kind === "label"`) F9 is taken (default prevented) but changes nothing, as labels have no breakpoint dot.

## Opening files from the computer
`openFiles(list)` (private, behind `files.onOpen`): `readFiles(list, LINK_LIMIT_MB * 2^20)` ([files](files.md), limit from [session](../shared/session.md): a larger file could not be shared by link or kept in localStorage). Read files whose names no tab has are added at once; those with names of existing tabs (`taken`) are not. When anything is `taken` or `refused`, `opening = { taken, refused }` and [OpenFilesDialog](components/OpenFilesDialog.md) asks. Private `addTabs(list)` adds files with `mergeFiles(tabs, [], list)` (a tab of the same name takes the new text, others are appended) and makes the last one active; nothing for an empty list.
