# src/App.tsx

All routes of the app plus the navbar frame. Router itself (`BrowserRouter`) is in [main.md](main.md).

## `export default function App()`
- Calls `useDebugger()` ([debugger/useDebugger.md](debugger/useDebugger.md)) here, so debugger state (script, input, run, layout) survives switching sections. Playback timers keep running while another section is shown.
- `<Routes>`, all inside the layout route `AppFrame` (paths from [routes.md](routes.md)):

| Path | Element |
|---|---|
| `/guide` | [GuidePage](pages/GuidePage.md) (placeholder) |
| `/debugger` | [DebuggerPage](pages/DebuggerPage.md) with `state`, `actions` |
| `/catalog` | [CatalogPage](pages/CatalogPage.md) in `<Suspense>` — only when `import.meta.env.DEV` |
| `*` (incl. `/`) | `<Navigate to="/debugger" replace />` — default section |

- Comment: sed run is a demo (`demoEngine` inside `useDebugger`); connecting sed.wasm replaces only that part.

## Module constant
- `CatalogPage = import.meta.env.DEV ? lazy(() => import('./pages/CatalogPage')) : null` — in production the condition is false at build time, so the catalog (and its sample data) is not in the bundle.

## `AppFrame()` (private, layout route)
- Local state `puzzleOpen` (false).
- `Frame` ([components/Layout.md](components/Layout.md)) with `nav` = `NavBar` ([components/Nav.md](components/Nav.md)), `label = cs.nav.label`:
  - `RouteTab to=/guide` "Průvodce SEDem", `RouteTab to=/debugger` "Debugger".
  - `NavTab` button "Skládačka", active while `puzzleOpen`; click → `puzzleOpen = true`.
  - `end`: round `IconButton`s `link` (`cs.nav.share`) and `info` (`cs.nav.about`) — placeholders without `onClick`.
- Children: `<Outlet />` (current page) and [PuzzleModal](pages/PuzzleModal.md) `open={puzzleOpen}`, close → false.

## `RouteTab({ to, children })` (private)
`NavTab` as a router link: `href = useHref(to)`, `onClick = useLinkClickHandler(to)` (client-side navigation, no reload), `active = useMatch(to) !== null`.

Used by [main.md](main.md).
