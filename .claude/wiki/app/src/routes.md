# src/routes.ts

- `export const routes = { guide: '/guide', debugger: '/debugger' } as const` — URL paths of the routed sections.
- `export type ModalId = 'puzzle' | 'about' | 'share'` — sections shown as a modal over the current page (navbar tab or icon, no URL).
- `export type DebuggerState = { command: string; files: SedFile[] }` — an example the debugger opens on start: files to open, command to run ([shared/sed/types](shared/sed/types.md)); the data of a share link ([shared/session](shared/session.md)).
- Used by [App.md](App.md) (routes, default redirect), [Grid.md](Grid.md) (tabs, modal state), [shared/session.md](shared/session.md) (`routes.debugger` and `DebuggerState` of the share link).
