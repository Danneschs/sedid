# src/shared/components/Icon.tsx

Inline SVG icon set: 24×24 viewBox, 2 px round stroke, color from `currentColor`. No CSS module.

- `paths` (private): JSX fragments per icon name.
- `type IconName` = `close | link | info` (close = ×, link = chain links, info = "i" in a circle).
- `Icon({ name, size = 20 })` → `<svg width/height=size fill="none" stroke="currentColor" aria-hidden="true">`.

Used by [Controls.md](Controls.md).
