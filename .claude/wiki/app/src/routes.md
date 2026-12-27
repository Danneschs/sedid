# src/routes.ts

- `export const routes = { guide: '/guide', debugger: '/debugger', lesson, topic }` — URL paths of the routed sections; `lesson(n)` → `/guide/lekce/n`, `topic(t: RefTopic)` → `/guide/prirucka/t`.
- `export type ModalId = 'puzzle' | 'about' | 'share' | 'tour'` — sections shown as a modal over the current page (navbar tab or icon, no URL).
- `export type DebuggerState = { command: string; files: SedFile[]; log?: TerminalEntry[]; tour?: boolean }` — an example the debugger opens on start: router state the guide sends to `/debugger` ("Vyzkoušet v debuggeru"), or the data of a share link ([shared/session](shared/session.md)); files to open, command to run ([shared/sed/types](shared/sed/types.md)) and, from a share link, the terminal entries before it (`log`, [debugger/types](debugger/types.md)). `tour` = the example of the app tour ([tour/useTour](tour/useTour.md)): nothing of it is saved, and an empty command only opens the files.
- Used by [App.md](App.md) (routes, default redirect), [Grid.md](Grid.md) (tabs, modal state), [pages/GuidePage.md](pages/GuidePage.md) (lesson and topic links, "Vyzkoušet v debuggeru" with `DebuggerState`), [pages/DebuggerPage.md](pages/DebuggerPage.md) (reads `DebuggerState`, clears it after use).
- [shared/session.md](shared/session.md) uses `routes.debugger` and `DebuggerState` for the share link.
