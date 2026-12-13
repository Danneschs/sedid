# src/pages/DebuggerPage.tsx

Debugger section, route `/debugger` (default; [../App.md](../App.md)). Styles: [DebuggerPage.module.md](DebuggerPage.module.md).

- `export default function DebuggerPage()`: no props. Lays out the page under the navbar: [ControlBar](../debugger/components/ControlBar.md) on top, two columns (`left`, `right`) in `body` below.
- Data: `sampleView` from [../debugger/sample.md](../debugger/sample.md). No sed run is connected: only typing into the terminal prompt, switching file tabs and editing a file change anything.
- State (`useState`, initial values from the sample): `prompt`, `files`, `activeFile`.
- ControlBar gets `position` = `{ step, total }` of `run.current` plus the size of each cycle (`run.cycles.map(c => c.size)`; `null` without a run), `playing` and `speed` from the sample; no callbacks are connected.
- Left column: [Terminal](../debugger/components/Terminal.md) with `sampleView.terminal`, `prompt` and `onPromptChange` = set the prompt (no `onSubmit`, no `onHistory`); below it [FileTabs](../debugger/components/FileTabs.md) with `files`, `active` = `activeFile`, `highlight` = `run.current.source` (or `null`), `onSelect` = set `activeFile`, `onChange` = replace that file's text in `files` (no `onAdd`, `onRemove`, `onRename`).
- Right column: when `run` is `null`, one [Panel](../shared/components/ui/Panel.md) with `cs.idle.title` (bold) and `cs.idle.text`, centered. With a run: [StepCard](../debugger/components/StepCard.md) with `run.current`, below it the `pair` grid with [Program](../debugger/components/Program.md) (`run.program`, `current` = `run.current.command`, `run.breakpoints`; no `onToggleBreakpoint`) and [Steps](../debugger/components/Steps.md) (`run.cycles`, `current` = `run.current.step`, `expanded` = `run.expanded`; no callbacks).
