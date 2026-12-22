# src/shared/version.ts

The SEDid version of this build, for the About modal. The only reader of the build-time constant `__SEDID_VERSION__` (set by `define` in [../../vite.config.md](../../vite.config.md); declared here with `declare const`).

- `export const APP_VERSION: { tag: string | null; describe: string | null }`
  - `tag`: an official build of a release, a plain `v*` tag such as `"v0.2.0"`; `null` = a development build.
  - `describe`: git's name of the code (`git describe --tags --match "v*" --dirty --always`, e.g. `"v0.2.0-53-geea7a72"`, `-dirty` with uncommitted changes), or the text `git archive` wrote into `app/version.txt`; `null` when the build could not tell.
- No side effects. Vitest uses the same Vite config, so tests see a value too (the dev server's: `tag` always `null`).

Used by [../pages/AboutModal.md](../pages/AboutModal.md).
