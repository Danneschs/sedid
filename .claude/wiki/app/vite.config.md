# vite.config.ts

Vite configuration. Source: `app/vite.config.ts`.

- `export default defineConfig({ plugins: [react()] })` — only `@vitejs/plugin-react`.
- No custom `build.rollupOptions.input` → build entry is the default `index.html`; `catalog.html` is reachable only in dev.
- No aliases, no server config, no env handling.
- Type-checked by `tsconfig.node.json` (node types, `module: nodenext`).
