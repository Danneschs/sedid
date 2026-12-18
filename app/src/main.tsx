import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import "./theme.css";
import App from "./App.tsx";
import { LangProvider } from "./shared/LangProvider";
import { openShareLink } from "./shared/session";

// a share link is decoded before the first render: decompression is async and the debugger takes its start files once
await openShareLink(window.location.hash);

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<LangProvider>
			<BrowserRouter>
				<App />
			</BrowserRouter>
		</LangProvider>
	</StrictMode>,
);
