# src/main.tsx

App bootstrap, loaded by [../index.md](../index.md). The only entry point.

- Imports global styles `./theme.css` ([theme.md](theme.md)) once.
- Before rendering, top-level `await openShareLink(window.location.hash)` ([shared/session.md](shared/session.md)): a share link is decompressed (async) first, so [DebuggerPage](pages/DebuggerPage.md) can read it synchronously in its first render. Without a share link this resolves at once.
- `createRoot(document.getElementById('root')!)` renders `<StrictMode><LangProvider><BrowserRouter><App /></BrowserRouter></LangProvider></StrictMode>` ([App.md](App.md), [shared/LangProvider.md](shared/LangProvider.md): the UI language for every component). `BrowserRouter` (`react-router`) uses real URL paths (`/debugger`), so the server must answer unknown paths with `index.html` (Vite dev/preview do; [../vite.config.md](../vite.config.md)).
- No exports.
