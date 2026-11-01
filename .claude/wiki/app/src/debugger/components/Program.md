# src/debugger/components/Program.tsx

Program listing with breakpoints. Lines numbered from 1; current line yellow. Styles: [Program.module.md](Program.module.md).

## `Program({ lines, current?, breakpoints, onToggleBreakpoint? })`
- `<ol>`; each `<li>` has `aria-current="step"` when `n === current`.
- Per line a breakpoint `<button>` (`aria-pressed` = line in `breakpoints`, `aria-label = cs.program.breakpoint(n)`, `title` adds "(F9)") → `onToggleBreakpoint(n)`; then `<code>{line}</code>`.
- Breakpoint is drawn as a circle via CSS `::after` (filled red when pressed).

Used by [../zones/DebuggerZone.md](../zones/DebuggerZone.md).
