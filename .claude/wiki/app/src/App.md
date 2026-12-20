# src/App.tsx

All routes of the app. The router itself (`HashRouter`: routes after `#`, e.g. `#/debugger`) is in [main.md](main.md).

## `export default function App()`
- `<Routes>`, all inside the layout route `<Grid />` ([Grid.md](Grid.md): navbar + page + modals; paths from [routes.md](routes.md)):

| Path | Element |
|---|---|
| `/guide/*` | [GuidePage](pages/GuidePage.md) (picks lesson or topic from the rest of the path) |
| `/debugger` | [DebuggerPage](pages/DebuggerPage.md) (empty) |
| `*` (incl. `/`) | `<Navigate to="/debugger" replace />` — default page |

Used by [main.md](main.md).
