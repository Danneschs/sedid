# src/routes.ts

- `export const routes = { guide: '/guide', debugger: '/debugger', catalog: '/catalog' } as const` — URL paths of the routed sections; `catalog` is registered only in development.
- `export type ModalId = 'puzzle' | 'about' | 'share'` — sections shown as a modal over the current page (navbar tab or icon, no URL).
- Used by [App.md](App.md) (routes, default redirect) and [Grid.md](Grid.md) (tabs, modal state).
