# src/shared/sed/sed.d.mts (+ generated sed.mjs, sed.wasm)

Hand-written types of `sed.mjs`, the Emscripten ES-module loader of GNU sed 4.9 with the SEDid trace patch. `sed.mjs` (~64 kB) and `sed.wasm` (~191 kB) are **generated** by `sed-wasm/build.sh` and committed; do not edit them. `sed.mjs` is excluded from Prettier (`app/.prettierignore`) and oxlint (`ignorePatterns` in `app/.oxlintrc.json`). Only [runSed](runSed.md) imports it.

Only these parts are typed:

| Type | Members |
|---|---|
| `FS` (private) | `writeFile(path, data: string)`; `mkdir(path)`; `chdir(path)`; `readdir(path): string[]`; `readFile(path, { encoding: "utf8" }): string`; `stat(path): { mode }`; `isFile(mode): boolean`; `init(stdin, stdout, stderr)` — per-byte callbacks, `null` keeps the default |
| `SedModule` | `FS`; `ENV: Record<string, string>` (program environment, read by `getenv`, set it in `preRun`); `callMain(args: string[]): number` (runs `main()`; `exit()` throws `ExitStatus` with `status`) |
| `SedOptions` (private) | `thisProgram?` (argv[0], error prefix), `printErr?(line)`, `preRun?: ((module) => void)[]` |
| default export | `createSed(options?): Promise<SedModule>` — loads a new instance |

Build flags baked into `sed.mjs`: `MODULARIZE`, `EXPORT_ES6`, `INVOKE_RUN=0`, `FORCE_FILESYSTEM`, `ALLOW_MEMORY_GROWTH`, exported `callMain`, `FS`, `ENV`. The loader contains a Node branch (`import("node:module")`); Vite externalizes it with a warning, it is not run in the browser.
