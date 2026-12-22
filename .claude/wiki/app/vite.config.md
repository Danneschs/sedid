# vite.config.ts

Vite configuration. Source: `app/vite.config.ts`.

- `export default defineConfig(({ command }) => ({ plugins: [react()], base: "./", define: { __SEDID_VERSION__ }, build: { chunkSizeWarningLimit: 850 } }))` — only `@vitejs/plugin-react`. The warning limit (kB, minified) sits just above the lazy [PuzzleModal](src/pages/PuzzleModal.md) chunk (~810 kB, nearly all Blockly with its Czech and English messages, see [Grid](src/Grid.md)); the main chunk is ~310 kB.
- No custom `build.rollupOptions.input` → build entry is the default `index.html` (the only HTML file).
- `base: "./"`: the built `index.html` loads `./assets/…` and `./favicon.svg`; inside the JS, chunks, CSS and `sed.wasm` are resolved against `import.meta.url`; CSS `url()`s are relative to the CSS file. So one build works in any folder of any static server. This holds only because the routes live in the hash ([HashRouter](src/main.md)): the page URL never goes below the app's folder.
- `define.__SEDID_VERSION__` = JSON of private `version(command === "serve")`: `{ tag, describe }` (read by [shared/version](src/shared/version.md)):
  - private `git(...args)`: `execFileSync("git", args)` in the repo root (`cwd: ".."`), trimmed stdout, `null` on any failure (no git, not a checkout, non-zero exit).
  - with git: `describe` = `git describe --tags --match v* --dirty --always`; dev server → `tag: null`; build → `tag` = `GITHUB_REF_NAME` when `GITHUB_REF_TYPE` is `tag` and the name matches private `TAG` (`/^v\d+(\.\d+)*$/`), else `git describe --tags --exact-match --match v* HEAD` when it matches `TAG` and `git diff --quiet HEAD` succeeds (clean tree), else `null`.
  - without git (a build from `source.tar.gz`): `app/version.txt`, which `git archive` fills in (`export-subst` in the root `.gitattributes`, `$Format:%(describe:tags=true,match=v*)$`): empty, missing or still `$Format…` → `{ tag: null, describe: null }`; else `describe` = its text and `tag` = it when it matches `TAG` (not on the dev server). Edits made after unpacking cannot be seen.
- No aliases, no server config. Env vars read: `GITHUB_REF_TYPE`, `GITHUB_REF_NAME` (set by GitHub Actions).
- Type-checked by `tsconfig.node.json` (node types, `module: nodenext`).
