# src/main.tsx

App bootstrap, loaded by [../index.md](../index.md). The only entry point.

- Imports global styles `./theme.css` ([theme.md](theme.md)) once.
- Before rendering, top-level `await openShareLink(hashSearch(window.location.hash))` ([shared/session.md](shared/session.md)): the route query of the hash (`?s=…` for a share link) is decoded and decompressed (async) first, so [DebuggerPage](pages/DebuggerPage.md) can read it synchronously in its first render. Without a share link this resolves at once.
- `createRoot(document.getElementById('root')!)` renders `<StrictMode><LangProvider><HashRouter useTransitions={false}><App /></HashRouter></LangProvider></StrictMode>` ([App.md](App.md), [shared/LangProvider.md](shared/LangProvider.md): the UI language for every component). `HashRouter` (`react-router`) keeps the route after `#` (`…/#/debugger`, `…/#/guide/prirucka/prikazy#cmd-s`), so the server only ever gets the app's folder: no `index.html` fallback is needed, and with `base: "./"` ([../vite.config.md](../vite.config.md)) one build works in any folder. `useTransitions={false}`: a navigation inside `flushSync` renders at once, as the page view transition of the navbar tabs ([Grid](Grid.md)) needs (no lazy routes).
- Global `hashchange` listener (added before rendering, never removed): reloads the page when the new hash's route query is a share link ([isShareLink](shared/session.md)), so the decoding above runs. A link pasted into an open tab, on any page, changes only the hash; the router's own navigations use the History API and fire no `hashchange`.
- No exports.
