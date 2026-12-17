import { Navigate, Route, Routes } from "react-router";
import Grid from "./Grid";
import DebuggerPage from "./pages/DebuggerPage";
import GuidePage from "./pages/GuidePage";
import { routes } from "./routes";

/** All routes of the app, each page inside Grid (navbar + page). Unknown paths go to the debugger. */
export default function App() {
	return (
		<Routes>
			<Route element={<Grid />}>
				<Route path={`${routes.guide}/*`} element={<GuidePage />} />
				<Route path={routes.debugger} element={<DebuggerPage />} />
				<Route path="*" element={<Navigate to={routes.debugger} replace />} />
			</Route>
		</Routes>
	);
}
