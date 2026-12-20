# vite.config.ts

Vite configuration. Source: `app/vite.config.ts`.

- `export default defineConfig({ plugins: [react()], base: "./", build: { chunkSizeWarningLimit: 850 } })` — only `@vitejs/plugin-react`. The warning limit (kB, minified) sits just above the lazy [PuzzleModal](src/pages/PuzzleModal.md) chunk (~810 kB, nearly all Blockly with its Czech and English messages, see [Grid](src/Grid.md)); the main chunk is ~310 kB.
- No custom `build.rollupOptions.input` → build entry is the default `index.html` (the only HTML file).
- `base: "./"`: the built `index.html` loads `./assets/…` and `./favicon.svg`; inside the JS, chunks, CSS and `sed.wasm` are resolved against `import.meta.url`; CSS `url()`s are relative to the CSS file. So one build works in any folder of any static server. This holds only because the routes live in the hash ([HashRouter](src/main.md)): the page URL never goes below the app's folder.
- No aliases, no server config, no env handling.
- Type-checked by `tsconfig.node.json` (node types, `module: nodenext`).
