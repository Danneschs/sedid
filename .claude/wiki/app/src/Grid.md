# src/Grid.tsx

Wrapper of the whole app, the same on every page: navbar on top, the page of the current route below, modal sections over it. Used as the layout route in [App.md](App.md). Styles: [Grid.module.md](Grid.module.md).

## `export default function Grid()`
- State `modal: ModalId | null` ([routes.md](routes.md)) — at most one modal open; `close()` → `null`.
- Renders `.frame`:
  - `<header class=bar>`:
    - Brand `<h1>`: `cs.brand.mark` ("SED") in mono on the accent, rotated −3°, then `cs.brand.rest` ("id").
    - `<nav aria-label={cs.nav.label}>` (centered in the bar): `RouteTab` `/guide` "Průvodce SEDem", `RouteTab` `/debugger` "Debugger", `NavTab` button "Skládačka" (active when `modal === 'puzzle'`, click → `'puzzle'`).
    - Round `IconButton`s ([shared/components/ui/IconButton.md](shared/components/ui/IconButton.md)): `link` "Sdílet odkazem" → `'share'`, `info` "O programu" → `'about'`.
  - `.page` > `<Outlet />` — the page of the current route.
  - Modal sections, each `open={modal === id}`, `onClose = close`: [PuzzleModal](pages/PuzzleModal.md), [AboutModal](pages/AboutModal.md), [ShareModal](pages/ShareModal.md).

## Private
- `RouteTab({ to, children })` — `NavTab` as a router link: `href = useHref(to)`, `onClick = useLinkClickHandler(to)` (client-side navigation, no reload), `active = useMatch({ path: to, end: false }) !== null` (active on nested paths too, e.g. `/guide/lekce/1`).
- `NavTab({ active?, children, ... })` — with `href`: `<a>`, `aria-current="page"` when active; without: `<button type="button">`. Active tab is underlined.
