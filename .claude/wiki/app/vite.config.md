# vite.config.ts

Vite configuration. Source: `app/vite.config.ts`.

- `export default defineConfig({ plugins: [react()], build: { chunkSizeWarningLimit: 850 } })` — only `@vitejs/plugin-react`. The warning limit (kB, minified) sits just above the lazy [PuzzleModal](src/pages/PuzzleModal.md) chunk (~810 kB, nearly all Blockly with its Czech and English messages, see [Grid](src/Grid.md)); the main chunk is ~310 kB.
- No custom `build.rollupOptions.input` → build entry is the default `index.html` (the only HTML file).
- Vite dev server and `vite preview` answer every unknown path with `index.html` (SPA fallback), so `BrowserRouter` deep links like `/debugger` work there; a production server needs the same fallback.
- No aliases, no server config, no env handling.
- Type-checked by `tsconfig.node.json` (node types, `module: nodenext`).
