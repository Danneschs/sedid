import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [react()],
	build: {
		// The puzzle's lazy chunk is ~730 kB, nearly all Blockly, which cannot be split further; the limit sits just
		// above it so a growing main chunk still warns.
		chunkSizeWarningLimit: 800,
	},
});
