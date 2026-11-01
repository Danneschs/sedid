# src/components/Nav.tsx

App navigation bar pieces (design system, router-agnostic). Styles: [Nav.module.md](Nav.module.md).

| Export | Props | Behavior |
|---|---|---|
| `Brand` | — | `<h1>`: `cs.brand.mark` ("SED") in mono on the accent, rotated −3°, followed by `cs.brand.rest` ("id") |
| `NavBar` | `label` (nav landmark name), `children` (tabs), `end?` (global icons) | `<header>`: `Brand`, `<nav aria-label={label}>` with children pushed right, `end` |
| `NavTab` | `active?`, `children`, and either `href: string` + anchor attrs or no `href` + button attrs | with `href`: `<a>`, `aria-current="page"` when active; without: `<button type="button">` (section opened as a modal). Active tab is underlined |

Used by [../App.md](../App.md) (`AppFrame`, `RouteTab`).
