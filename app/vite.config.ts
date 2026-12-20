import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [react()],
	// Relative asset URLs, so one build works in any folder of any server. Safe only because the routes live in the
	// hash (HashRouter): the page URL never goes below the app's folder.
	base: "./",
	build: {
		// The puzzle's lazy chunk is ~810 kB, nearly all Blockly (with its Czech and English messages), which cannot be
		// split further; the limit sits just above it so a growing main chunk still warns.
		chunkSizeWarningLimit: 850,
	},
});
