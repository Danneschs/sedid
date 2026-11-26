# src/main.tsx

App bootstrap, loaded by [../index.md](../index.md). The only entry point.

- Imports global styles `./theme.css` ([theme.md](theme.md)) once.
- `createRoot(document.getElementById('root')!)` renders `<StrictMode><BrowserRouter><App /></BrowserRouter></StrictMode>` ([App.md](App.md)). `BrowserRouter` (`react-router`) uses real URL paths (`/debugger`), so the server must answer unknown paths with `index.html` (Vite dev/preview do; [../vite.config.md](../vite.config.md)).
- No exports.
