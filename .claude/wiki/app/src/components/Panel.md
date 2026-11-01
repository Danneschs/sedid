# src/components/Panel.tsx

Zone container and collapsed-column rail. Styles: [Panel.module.md](Panel.module.md).

## `Panel({ title, collapsed?, onToggle?, extras?, children?, headProps?, dragHint? })`
- `<section aria-label={title}>` white surface.
- `<header>` gets `headProps` spread (e.g. `draggable` + zone drag handlers); class `draggable` when `dragHint` set.
  - `<h2>` with a single `<button aria-expanded={!collapsed}>` = chevron icon + title → `onToggle`.
  - `extras` (right side, e.g. Tabs) shown only when not collapsed.
  - `dragHint` → grip icon `<span title={dragHint}>` (visible on header hover).
- Body rendered only when not collapsed.

## `Rail({ title, onClick? })`
A fully collapsed column: 48 px vertical button with chevron and rotated title (`writing-mode: vertical-rl`), `aria-expanded={false}`.

Used by all zones ([../debugger/ScriptZone.md](../debugger/ScriptZone.md) etc.) and [../debugger/DebuggerView.md](../debugger/DebuggerView.md) (Rail).
