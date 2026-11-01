# src/debugger/logic/shortcuts.ts

Stepping bounds and window keyboard shortcuts.

## `stepping(run: Run | null): { atStart, atEnd }`
- `atStart = !run || run.current.step <= 1`
- `atEnd = !run || run.current.step >= run.total`
Shared by the toolbar (disabled buttons, [../TopBar.md](../TopBar.md)) and the shortcuts below.

## `useShortcuts({ state, actions }: ViewProps)`
Registers a `keydown` listener on `window` (re-registered when `state`/`actions` change, removed on cleanup).
- Ignored entirely while any modal is open (`document.querySelector('dialog[open]')`; the modals live outside the debugger, in [../../App.md](../../App.md)). Esc is handled by `<dialog>`.
- Bindings `[matches, action, allowed]`, first match wins:

| Key | Action | Allowed when |
|---|---|---|
| Ctrl+Enter / Cmd+Enter | `actions.run` | always |
| Shift+F10 | `actions.stepBack` | `!atStart` |
| F10 | `actions.step` | `!atEnd` |
| F5 | `actions.runToBreakpoint` | `!atEnd` |
| F9 | `toggleBreakpoint(run.current.programLine)` | current snapshot has a `programLine` |

- On any match `preventDefault()` is called (even if not allowed) — F5 would reload the page, F10 opens a menu in some browsers; the action runs only if allowed.
- Listener is global, so Ctrl+Enter also fires while typing in editors.

Used by [../DebuggerView.md](../DebuggerView.md).
