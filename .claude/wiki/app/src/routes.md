# src/routes.ts

- `export const routes = { guide: '/guide', debugger: '/debugger', lesson, topic }` — URL paths of the routed sections; `lesson(n)` → `/guide/lekce/n`, `topic(t: RefTopic)` → `/guide/prirucka/t`.
- `export type ModalId = 'puzzle' | 'about' | 'share'` — sections shown as a modal over the current page (navbar tab or icon, no URL).
- `export type DebuggerState = { command: string; files: SedFile[] }` — router state the guide sends with `navigate(routes.debugger, { state })` ("Vyzkoušet v debuggeru"); `SedFile` from [shared/sed/types.md](shared/sed/types.md). The debugger page does not read it yet.
- Used by [App.md](App.md) (routes, default redirect), [Grid.md](Grid.md) (tabs, modal state) and [pages/GuidePage.md](pages/GuidePage.md) (lesson and topic links, `DebuggerState`).
- [shared/session.md](shared/session.md) uses `routes.debugger` and `DebuggerState` for the share link.
