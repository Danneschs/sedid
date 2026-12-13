# src/shared/components/ui/Panel.tsx

Card of the debugger window. Visual only. Styles: [Panel.module.md](Panel.module.md).

- `Panel({ title?, meta?, dark?, className?, children })` → `<section>`:
  - with `title`: `<header>` with `<h2>{title}</h2>` and `meta` (any node) on the right;
  - without `title`: no header, the body gets padding on all sides;
  - body `<div>` holds `children` and scrolls by itself;
  - `dark`: terminal look (`--term-*` tokens);
  - `className` is added to the section; it may set the CSS variable `--pad` (body padding).
