import { lazy, Suspense, useState, type ReactNode } from 'react'
import { Navigate, Outlet, Route, Routes, useHref, useLinkClickHandler, useMatch } from 'react-router'
import { IconButton } from './components/Controls'
import { Frame } from './components/Layout'
import { NavBar, NavTab } from './components/Nav'
import { cs } from './cs'
import { useDebugger } from './debugger/useDebugger'
import DebuggerPage from './pages/DebuggerPage'
import GuidePage from './pages/GuidePage'
import PuzzleModal from './pages/PuzzleModal'
import { routes } from './routes'

// In production the condition is false at build time, so the catalog is left out of the bundle.
const CatalogPage = import.meta.env.DEV ? lazy(() => import('./pages/CatalogPage')) : null

/** NavTab bound to a route: router link, active while its path matches the URL. */
function RouteTab({ to, children }: { to: string; children: ReactNode }) {
  const href = useHref(to)
  const onClick = useLinkClickHandler(to)
  const active = useMatch(to) !== null
  return (
    <NavTab href={href} active={active} onClick={onClick}>
      {children}
    </NavTab>
  )
}

/** Navbar on top, the page of the current route below. Skládačka opens as a modal over it. */
function AppFrame() {
  const [puzzleOpen, setPuzzleOpen] = useState(false)

  return (
    <Frame
      nav={
        <NavBar
          label={cs.nav.label}
          end={
            // Placeholders: share and about are not connected yet
            <>
              <IconButton variant="round" icon="link" label={cs.nav.share} />
              <IconButton variant="round" icon="info" label={cs.nav.about} />
            </>
          }
        >
          <RouteTab to={routes.guide}>{cs.nav.guide}</RouteTab>
          <RouteTab to={routes.debugger}>{cs.nav.debugger}</RouteTab>
          <NavTab active={puzzleOpen} onClick={() => setPuzzleOpen(true)}>
            {cs.nav.puzzle}
          </NavTab>
        </NavBar>
      }
    >
      <Outlet />
      <PuzzleModal open={puzzleOpen} onClose={() => setPuzzleOpen(false)} />
    </Frame>
  )
}

/**
 * All routes of the app. Debugger state lives here, so it survives switching sections.
 * The sed run is a demo for now (demoEngine in useDebugger); connecting sed.wasm replaces only that part.
 */
export default function App() {
  const { state, actions } = useDebugger()

  return (
    <Routes>
      <Route element={<AppFrame />}>
        <Route path={routes.guide} element={<GuidePage />} />
        <Route path={routes.debugger} element={<DebuggerPage state={state} actions={actions} />} />
        {CatalogPage && (
          <Route
            path={routes.catalog}
            element={
              <Suspense>
                <CatalogPage />
              </Suspense>
            }
          />
        )}
        <Route path="*" element={<Navigate to={routes.debugger} replace />} />
      </Route>
    </Routes>
  )
}
