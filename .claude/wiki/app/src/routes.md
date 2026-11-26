# src/routes.ts

- `export const routes = { guide: '/guide', debugger: '/debugger' } as const` — URL paths of the routed sections.
- `export type ModalId = 'puzzle' | 'about' | 'share'` — sections shown as a modal over the current page (navbar tab or icon, no URL).
- Used by [App.md](App.md) (routes, default redirect) and [Grid.md](Grid.md) (tabs, modal state).
