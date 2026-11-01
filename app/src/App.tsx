import { lazy, Suspense } from "react";
import { Navigate, Route, Routes } from "react-router";
import { useDebugger } from "./debugger/state/useDebugger";
import Grid from "./Grid";
import DebuggerPage from "./pages/DebuggerPage";
import GuidePage from "./pages/GuidePage";
import { routes } from "./routes";

// In production the condition is false at build time, so the catalog is left out of the bundle.
const CatalogPage = import.meta.env.DEV ? lazy(() => import("./pages/CatalogPage")) : null;

/**
 * All routes of the app, each page inside Grid (navbar + page). Debugger state lives here, so it survives
 * switching pages. The sed run is a demo for now (demoEngine in useDebugger); connecting sed.wasm replaces only that part.
 */
export default function App() {
	const { state, actions } = useDebugger();

	return (
		<Routes>
			<Route element={<Grid />}>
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
	);
}
