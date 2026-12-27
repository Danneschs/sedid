# src/shared/components/ui/Panel.tsx

Card of the debugger window, optionally collapsible. Visual only; reads `cs.panel` via `useTexts()`. Styles: [Panel.module.md](Panel.module.md).

- `Panel({ title?, meta?, dark?, className?, collapsed?, onToggle?, side? = "start", children, "data-tour"? })` → `<section>`:
  - with `title`: `<header>` with `<h2>{title}</h2>` and `meta` (any node) on the right;
  - `onToggle` (with `title`): the header ends with an [IconButton](IconButton.md) `chevron`, size `sm`, ghost, `aria-expanded` = not `collapsed`, label `cs.panel.expand(title)` "Rozbalit panel {title}" when collapsed, else `cs.panel.collapse(title)` "Sbalit panel {title}"; click calls `onToggle`; `side` = the edge the panel collapses towards: the chevron points there while open (`start` ‹, `end` ›) and back while collapsed;
  - the header keeps the title and the toggle in view: a `meta` too wide for the panel is cut off (components hide parts of it by the panel's width, see [Terminal](../../../debugger/components/Terminal.module.md), [Program](../../../debugger/components/Program.module.md));
  - `collapsed`: the body is not rendered, only the header; squeezed into a column at most 80px wide the header turns into a vertical strip (CSS container query), in a wide column it stays a row;
  - without `title`: no header, the body gets padding on all sides;
  - body `<div>` holds `children` and scrolls by itself;
  - `dark`: terminal look (`--term-*` tokens);
  - `data-tour` goes to the section: the mark the app tour finds the panel by ([tour/stops](../../../tour/stops.md));
  - `className` is added to the section; it may set the CSS variable `--pad` (body padding).
