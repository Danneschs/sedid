# src/components/Layout.tsx

Window and in-zone layout primitives. Styles: [Layout.module.md](Layout.module.md).

| Export | Props | Behavior |
|---|---|---|
| `Frame` | `nav`, `children` | app window: `nav` on top, `children` (the current section) fill the rest; the window never scrolls |
| `Shell` | `top`, `children` | debugger section: top area then content, `height: 100%` of its parent; the page never scrolls, zones scroll |
| `Columns` | `children` | `<main>` row of zone columns (with Splitters between) |
| `Column` | `grow: number`, `children` | vertical column; `flexGrow = grow` (relative width) |
| `ZoneSlot` | `HTMLAttributes<div>` + `grow?`, `drop?: DropSide \| null` | slot for one zone; `grow` = relative height (absent → collapsed zone, content height only, class `fixed`); `drop` renders the dashed drop overlay on that side; rest props (drag handlers) spread onto the div |
| `Splitter` | `direction: 'columns'\|'rows'`, `label`, `onResize?(share)`, `disabled?`, `min?` | resize handle between previous and next sibling elements (see below) |
| `Split` | `children` | two parts side by side inside a zone (program \| states), wraps when narrow |
| `Stack` | `gap = 20`, `grow?`, `children` | vertical stack with inline `gap` px; `grow` fills remaining zone height |
| `Subsection` | `title`, `extras?`, `children` | zone part with small `h3` heading and extras on the right (Program, Výstup) |

- `type DropSide = 'before' | 'after' | 'left' | 'right'` (same values as `ZoneSide`).

## Splitter details
- `disabled` or no `onResize` → plain `aria-hidden` gap div (nothing to resize next to a collapsed zone).
- Active: `role="separator"`, `aria-orientation` vertical for columns / horizontal for rows, `aria-label`/`title` = label, `tabIndex 0`.
- Measures `previousElementSibling` and `nextElementSibling` bounding rects (px).
- `resizeTo(prevPx, total)`: clamps `prevPx` to `[least, total - least]` and calls `onResize(prevPx / total)`. `least = min ?? (columns ? minColumn() : 120)`; `minColumn()` reads CSS `--min-column` from `document.documentElement` (fallback 330) so CSS and JS agree.
- Pointer: `setPointerCapture`, listens to `pointermove`/`pointerup` on the element.
- Keyboard: ArrowLeft/ArrowUp = −32 px, ArrowRight/ArrowDown = +32 px.

Used by [../App.md](../App.md) (`Frame`), [../debugger/DebuggerView.md](../debugger/DebuggerView.md) and zones.
