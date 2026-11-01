# src/App.tsx

All routes of the app. The router itself (`BrowserRouter`) is in [main.md](main.md).

## `export default function App()`
- Calls `useDebugger()` ([debugger/state/useDebugger.md](debugger/state/useDebugger.md)) here, so debugger state (script, input, run, layout) survives switching pages. Playback timers keep running while another page is shown.
- `<Routes>`, all inside the layout route `<Grid />` ([Grid.md](Grid.md): navbar + page + modals; paths from [routes.md](routes.md)):

| Path | Element |
|---|---|
| `/guide` | [GuidePage](pages/GuidePage.md) (placeholder) |
| `/debugger` | [DebuggerPage](pages/DebuggerPage.md) with `state`, `actions` |
| `/catalog` | [CatalogPage](pages/CatalogPage.md) in `<Suspense>` — only when `import.meta.env.DEV` |
| `*` (incl. `/`) | `<Navigate to="/debugger" replace />` — default page |

- Comment: sed run is a demo (`demoEngine` inside `useDebugger`); connecting sed.wasm replaces only that part.

## Module constant
- `CatalogPage = import.meta.env.DEV ? lazy(() => import('./pages/CatalogPage')) : null` — in production the condition is false at build time, so the catalog (and its sample data) is not in the bundle.

Used by [main.md](main.md).
