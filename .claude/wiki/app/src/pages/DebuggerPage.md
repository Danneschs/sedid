# src/pages/DebuggerPage.tsx

Debugger section, route `/debugger` (default; [../App.md](../App.md)). Styles: [DebuggerPage.module.md](DebuggerPage.module.md).

- `export default function DebuggerPage()`: no props. Lays out the page under the navbar: [ControlBar](../debugger/components/ControlBar.md) on top, two columns (`left`, `right`) in `body` below.
- State and logic: [useDebugger](../debugger/useDebugger.md) with the module constant `START_FILES` = one file `vstup.txt` with `kočka leží na okně` / `pes spí na gauči` / `kočka a pes` (final newline), so the terminal's hint `sed 's/kočka/pes/' vstup.txt` works. The page only passes the hook's view and callbacks on.
- ControlBar gets `position` = `{ step, total }` of `run.current` plus the size of each cycle (`run.cycles.map(c => c.size)`; `null` without a run), `playing`, `speed`, `busy` and all `controls` callbacks.
- Left column: [Terminal](../debugger/components/Terminal.md) with `view.terminal`, `view.prompt` and the hook's `terminal` callbacks; below it [FileTabs](../debugger/components/FileTabs.md) with `view.files`, `active` = `view.activeFile`, `highlight` = `run.current.source` (or `null`) and the hook's `files` callbacks.
- Right column: when `run` is `null`, one [Panel](../shared/components/ui/Panel.md) with `cs.idle.title` (bold) and `cs.idle.text`, centered. With a run: [StepCard](../debugger/components/StepCard.md) with `run.current`, below it the `pair` grid with [Program](../debugger/components/Program.md) (`run.program`, `current` = `run.current.command`, `run.breakpoints`, `onToggleBreakpoint`) and [Steps](../debugger/components/Steps.md) (`run.cycles`, `current` = `run.current.step`, `expanded` = `run.expanded`, `onJump`, `onToggleCycle`).
