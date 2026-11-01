# src/debugger/TopBar.tsx

Action bar, options row and notices under them. Rendered in `Shell top` by [DebuggerView.md](DebuggerView.md).

## Module constants
- `t = cs.toolbar`; `optionKeys` = keys of `cs.optionLabels`; `speeds`, `encodings` = `choices(...)` ([choices.md](choices.md)).
- `noticeKind: Record<NoticeCode, 'info'|'warn'|'error'>`: `stale`, `noStorage` → warn; `runFailed` → error; all others → info.

## `TopBar({ state, actions }: ViewProps)`
Uses `stepping(run)` ([shortcuts.md](shortcuts.md)) for disabled states; `enabled` = pill labels of flags that are on.

1. `ActionBar` ([../components/Toolbar.md](../components/Toolbar.md)), no `end`. Share and about icons are in the app navbar ([../App.md](../App.md)); no UI control calls `actions.share` or `actions.showAbout` now, so [AboutSheet](AboutSheet.md) is not reachable.
   - Primary main `Button` icon `run`, shortcut Ctrl+Enter → `actions.run` ("Spustit").
   - `ButtonGroup` "Krokování": IconButton `restart` (disabled atStart) → `restart`; Button `stepBack` Shift+F10 (disabled atStart); marker Button `step` F10 (disabled atEnd); IconButton `skipCycle` (disabled atEnd); IconButton `toBreakpoint` F5 (disabled atEnd).
   - `ButtonGroup` "Přehrávání": Button play/pause (icon and label by `state.playing`; disabled when `atEnd && !playing`) → `togglePlay`; `Select` speed → `setSpeed`.
2. `OptionsRow` collapsed = `optionsCollapsed`, `onToggle` → `toggleOptions`, `summary` = enabled labels joined by space. Children: one `TogglePill` per option key (label, hint = explanation, `onChange` → `setOption(k, on)`) + `Select` encoding → `setEncoding`.
3. One `Message` ([../components/Message.md](../components/Message.md)) per notice: `kind = noticeKind[code]`, close → `dismissNotice(id)`, text `cs.notices.text[code]` + `" " + detail` if any. `stale` notices get a primary "Spustit znovu" button → `actions.run`.

Components from [../components/Controls.md](../components/Controls.md).
