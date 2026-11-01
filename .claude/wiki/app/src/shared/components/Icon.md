# src/shared/components/Icon.tsx

Inline SVG icon set: 24×24 viewBox, 2 px round stroke, color from `currentColor`. No CSS module.

- `paths` (private): JSX fragments per icon name.
- `type IconName` = `run | restart | stepBack | step | skipCycle | toBreakpoint | play | pause | chevron | link | info | save | download | close | up | copy | trash | puzzle | plus | grip`.
  - `run` is a filled triangle; `play` is the outlined triangle; `toBreakpoint` has a filled dot; `chevron` points down (rotated via CSS for collapsed state and reused for "Dolů").
- `Icon({ name, size = 20 })` → `<svg width/height=size fill="none" stroke="currentColor" aria-hidden="true">`.

Used by [Controls.md](Controls.md), [../../debugger/components/Panel.md](../../debugger/components/Panel.md), [../../debugger/components/Toolbar.md](../../debugger/components/Toolbar.md).
