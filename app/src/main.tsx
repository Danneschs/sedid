import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { HashRouter } from "react-router";
import "./theme.css";
import App from "./App.tsx";
import { LangProvider } from "./shared/LangProvider";
import { hashSearch, isShareLink, openShareLink } from "./shared/session";

// a share link is decoded before the first render: decompression is async and the debugger takes its start files once
await openShareLink(hashSearch(window.location.hash));

// A share link pasted into an open tab changes only the hash, which does not reload the page; reloading lets the
// decoding above run. The router's own navigations use the History API and fire no hashchange.
window.addEventListener("hashchange", () => {
	if (isShareLink(hashSearch(window.location.hash))) window.location.reload();
});

// HashRouter keeps the route after "#", so the server only ever sees the app's own folder: the build works in any
// folder (base "./" in vite.config.ts) and needs no fallback to index.html for deep links. Without transitions a
// navigation inside flushSync renders at once, as the page view transition of the navbar tabs needs (no lazy routes).
createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<LangProvider>
			<HashRouter useTransitions={false}>
				<App />
			</HashRouter>
		</LangProvider>
	</StrictMode>,
);
