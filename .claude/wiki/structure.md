# sed-id — structure

Entry point of the LLM-oriented wiki for the whole repo. One page per code file, at the **same path relative to the repo root** with the extension replaced by `.md` (`app/src/x/y.tsx` → `.claude/wiki/app/src/x/y.md`, `app/src/x/y.module.css` → `.claude/wiki/app/src/x/y.module.md`).

## Repo overview

**SEDid** — interactive debugger and command generator for the `sed` language. Semester project for the course "Formální jazyky a překladače" (ZČU FAV). Authors (per `pres1/main.tex`): Daniel Sibolerski, Jan Gabriel Feřstek.

| Work folder | What | Wiki |
|---|---|---|
| `app/` | SEDid web app: sed debugger + (planned) guide and puzzle (React + Vite + TS) | [app section](#app--sedid-web-app) below, pages under `app/` |
| `sed-wasm/` | Build of GNU sed 4.9 → WebAssembly with the SEDid trace patch; output goes to `app/src/debugger/sed/` | [sed-wasm section](#sed-wasm--gnu-sed-in-webassembly) below (no pages: not app code) |
| `pres1/` | Beamer slides `main.tex` (+ built `main.pdf`): "SEDid — Interaktivní debugger a generátor příkazů jazyka SED", Czech | no pages (not app code) |

Repo root: `.gitignore` ignores LaTeX build files (`*.aux`, `*.log`, `*.nav`, `*.out`, `*.snm`, `*.toc`, `*.vrb`, `*.synctex.gz`, …). Git branches: `main`, `ui-debugger`.

---

## `app/` — SEDid web app

### Purpose

- App with sections chosen in a top navbar ([app/src/Grid.md](app/src/Grid.md)): **Průvodce SEDem** (route `/guide`, placeholder), **Debugger** (route `/debugger`, default), **Skládačka** (puzzle in a modal, opened from the navbar), plus icons **Sdílet odkazem** (modal, placeholder) and **O programu** (About modal).
- Debugger: shows step by step what GNU `sed` does with each input line (pattern space, hold space, jumps, output).
- Puzzle: builds a sed script from colored pieces; the resulting script is shown under the canvas. It is not connected to the debugger.
- Current state: **UI only**. Every UI action works on real state, but running sed is faked: `Spustit` (Run) loads a hand-written trace of `1!G;h;$!d` on input `A\nB\nC` (`demoEngine` in [app/src/debugger/state/demo.md](app/src/debugger/state/demo.md)). Real GNU sed already runs as WebAssembly with a step trace ([app/src/debugger/sed/runSed.md](app/src/debugger/sed/runSed.md)), but is not connected to `useDebugger` yet.
- Not implemented yet: connecting `runSed` to the debugger (replacing `demoEngine`), text → puzzle pieces conversion (only pieces → text exists), puzzle → debugger transfer, auto-saving script/input/pieces, share by link (modal is a placeholder), moving zones by keyboard, guide content.
- All UI text is Czech (`<html lang="cs">`), centralized in [app/src/cs.md](app/src/cs.md).

### Stack

| Item | Value |
|---|---|
| UI | React 19 (`react`, `react-dom` ^19.3), function components + hooks, `StrictMode` |
| Routing | `react-router` ^8.5, `BrowserRouter` (real paths, e.g. `/debugger`; the server must answer unknown paths with `index.html`, Vite dev/preview do) |
| Language | TypeScript ~7.0 (`tsc -b`), `erasableSyntaxOnly`, `verbatimModuleSyntax`, `allowImportingTsExtensions` |
| Build/dev | Vite ^8.3 + `@vitejs/plugin-react` |
| Lint | oxlint (plugins `react`, `typescript`, `oxc`; `react/rules-of-hooks` error, `react/only-export-components` warn); no ESLint |
| Format | Prettier (exact version in devDependencies), `app/.prettierrc.json`: tabs (width 4), `printWidth` 120, `bracketSameLine`; otherwise defaults (double quotes, semicolons, trailing commas). `app/.prettierignore`: `dist`, `node_modules`, `package-lock.json`, `*.md` |
| Styles | CSS Modules (`*.module.css`, class names scoped per component) next to each component + global tokens/reset in `src/theme.css` |
| Fonts | `@fontsource/lexend` (400/500/600, UI), `@fontsource/ibm-plex-mono` (400/500, code) |
| Tests | none; `npm run check` runs plain assertions with Node's `--experimental-strip-types` |
| sed | GNU sed 4.9 compiled to WebAssembly by Emscripten (`sed.mjs` + `sed.wasm` in `src/debugger/sed/`, built by `sed-wasm/build.sh`) |

### Key concepts

- **Folder rule**: code used by 2+ sections (debugger, puzzle, pages, Grid) lives in `src/shared/`; code of one section lives in that section's folder (`debugger/`, `puzzle/`); the app wrapper is `src/Grid.tsx`. Every component has its own `*.module.css` next to it; only `src/theme.css` is global.
- **Sections and routing** ([app/src/App.md](app/src/App.md)): one section = one file in `src/pages/` (routed pages and modals alike). `App` holds only routes, all inside the layout route `Grid` ([app/src/Grid.md](app/src/Grid.md): navbar + current page + modals; the same on every page). At most one modal is open (`ModalId`, [app/src/routes.md](app/src/routes.md)). Debugger state is held in `App`, puzzle state in `PuzzleModal`, so both survive switching sections or closing. Unknown paths redirect to `/debugger`.
- **State/actions contracts**: each stateful section is driven by a state object (what to show) and an actions object (what the user did): `DebuggerState`/`DebuggerActions` ([app/src/debugger/state/types.md](app/src/debugger/state/types.md)), `PuzzleState`/`PuzzleActions` ([app/src/puzzle/types.md](app/src/puzzle/types.md)). Logic sends data, not sentences: a debugger step is a `StepEvent` (`read` / `command` / `endCycle`), a message is a `Notice` with a code. Text is composed by the UI ([app/src/debugger/logic/describe.md](app/src/debugger/logic/describe.md), [app/src/cs.md](app/src/cs.md)).
- **Components**: visual only — props for appearance plus optional `onX` callbacks, no app state. Without `onX`, inputs render read-only. Shared ones in `shared/components/`, section ones in `debugger/components/` and `puzzle/`.
- **Debugger window** (`src/debugger/`): composes components into 4 **zones** (`script`, `input`, `debugger`, `steps`) arranged in a user-editable **layout** (columns of zones; drag, resize, collapse) under a top bar. Subfolders: `zones/`, `components/`, `state/`, `logic/`.
- **Puzzle (Skládačka)** (`src/puzzle/`): block-based script editor. Pieces form a tree (`PuzzleNode`, `{` blocks have children); the script text is derived with `toScript` ([app/src/puzzle/model.md](app/src/puzzle/model.md)).
- **Trace**: a debugger run is a list of `Snapshot`s (state after each step) grouped into cycles; the UI shows the current snapshot, timeline, program with breakpoints and output.
- **Catalog** ([app/src/pages/CatalogPage.md](app/src/pages/CatalogPage.md)): dev-only route `/catalog` showing components from all folders, the debugger window and the puzzle with sample data and no-op actions; lazy-loaded, absent from the production bundle.

### Run flow (commands run in `app/`)

- `npm run dev` → Vite dev server: [app/index.md](app/index.md) → [app/src/main.md](app/src/main.md) → [app/src/App.md](app/src/App.md). `/` redirects to `/debugger`; `/catalog` = design-system catalog (dev only).
- `npm run build` → `tsc -b && vite build` (only `index.html` is a build input; [app/vite.config.md](app/vite.config.md)).
- `npm run lint` → `oxlint`.
- `npm run format` → `prettier --write .` (reformats the app; `npx prettier --check .` verifies).
- `npm run check` → `node --experimental-strip-types --no-warnings` on [src/debugger/logic/model.check.ts](app/src/debugger/logic/model.check.md) (zone layout), then [src/puzzle/model.check.ts](app/src/puzzle/model.check.md) (piece tree, script text), then [src/debugger/sed/runSed.check.ts](app/src/debugger/sed/runSed.check.md) (sed.wasm trace).
- `npm run preview` → `vite preview` (serves the build, with `index.html` fallback for deep links).
- Deploy: static files from `dist/`; the server needs an `index.html` fallback for unknown paths (e.g. nginx `try_files $uri /index.html`).
- Runtime: `main` → `BrowserRouter` → `App` (`useDebugger()` → `{ state, actions }`) → `Grid` (navbar + `Outlet` + `PuzzleModal`/`AboutModal`/`ShareModal`): `/guide` → `GuidePage`, `/debugger` → `DebuggerPage` → `DebuggerView`, `/catalog` (dev) → `CatalogPage`, `*` → redirect to `/debugger`.

### Config and data

| What | Where |
|---|---|
| npm scripts, deps | `app/package.json` |
| TS project refs | `app/tsconfig.json` → `tsconfig.app.json` (`src`, DOM, `vite/client` types) + `tsconfig.node.json` (`vite.config.ts`, node types) |
| Lint config | `app/.oxlintrc.json` (ignores generated `src/debugger/sed/sed.mjs`, also in `.prettierignore`) |
| Format config | `app/.prettierrc.json`, `app/.prettierignore` |
| Vite config | `app/vite.config.ts` |
| Favicon | `app/public/favicon.svg` |
| Design tokens | `app/src/theme.css` |
| UI texts, sed command table | `app/src/cs.ts` |
| Browser storage | `localStorage["sed-debugger:layout"]` = JSON `Layout` (zone layout only); probe key `sed-debugger:layout:test` |
| Env vars | none |

### Source tree

```
app/
  index.html                     the only HTML entry, mounts /src/main.tsx
  vite.config.ts                 Vite config: React plugin only
  src/
    main.tsx                     bootstrap: theme.css + <BrowserRouter><App/> in StrictMode
    App.tsx                      all routes inside Grid; holds useDebugger() state
    Grid.tsx / .module.css       app wrapper: navbar (brand, tabs, icons), page (<Outlet/>), modals
    routes.ts                    URL paths of the routed sections, ModalId
    cs.ts                        all Czech UI texts, sed command names/explanations, arg labels
    theme.css                    global: design tokens, fonts, reset, focus ring, reduced motion
    pages/                       one file per section (routed page or modal)
      GuidePage.tsx / .module.css    Průvodce SEDem (placeholder)
      DebuggerPage.tsx           Debugger: DebuggerView with App's state
      PuzzleModal.tsx            Skládačka: puzzle in a modal, owns usePuzzle()
      AboutModal.tsx             O programu: about text + keyboard shortcuts
      ShareModal.tsx             Sdílet odkazem (placeholder)
      CatalogPage.tsx / .module.css  dev-only catalog
    shared/                      used by 2+ sections
      components/
        Controls.tsx / .module.css   Button, IconButton, ButtonGroup, TogglePill, Select, Tabs, Chip, CodeChip, ContextPill
        Icon.tsx                 inline SVG icon set
        List.tsx / .module.css   EmptyNote, ItemList, ShortcutList
        Sheet.tsx / .module.css  modal <dialog> and SheetCard
        choices.ts               label map → Choice[]
      sed/
        commands.ts              sed commands by group, Group/Command types, lookups
    puzzle/                      Skládačka: logic, components and styles
      PuzzleView.tsx             palette, canvas, piece settings, resulting script
      Pieces.tsx / .module.css   Piece, Block, DropGap, PaletteGroup, Canvas, Settings, PuzzleWindow
      Field.tsx / .module.css    labelled text Field, ChoicePills
      types.ts                   PuzzleState / PuzzleActions contract, PuzzleNode
      usePuzzle.ts               state hook implementing all puzzle actions
      usePieceDrag.ts            HTML5 drag of pieces
      model.ts                   pure piece-tree ops, pieces → script text
      model.check.ts             assertions for model.ts (npm run check)
      initial.ts                 emptyPuzzle, noopPuzzleActions
      sample.ts                  samplePuzzle (catalog)
    debugger/                    debugger window
      DebuggerView.tsx           whole window: top bar, columns, splitters, zones
      TopBar.tsx                 action bar, options row, notices
      zones/
        ScriptZone.tsx           Script zone (text / recipes / library)
        InputZone.tsx            Input zone (text / files)
        DebuggerZone.tsx         Debugger zone (hero, program, states, output)
        StepsZone.tsx            Steps zone (timeline)
      components/                debugger-only components, each with .module.css
        CodeEditor               textarea with line-number gutter and error line
        Hero                     main "what just happened" sentence + progress bar
        Layout                   Shell, Columns, Column, ZoneSlot, Splitter, Split, Stack, Subsection
        Message                  info/warn/error message bar
        Output                   output area with highlighted fresh output
        Panel                    zone panel (collapsible header) and Rail
        Program                  program lines with breakpoint toggles
        StateBox                 pattern/hold space value box
        Timeline                 steps grouped by cycle
        Toolbar                  ActionBar, OptionsRow
        Visible                  renders invisible chars as symbols
      state/
        types.ts                 DebuggerState / DebuggerActions contract and data types
        useDebugger.ts           state hook implementing all actions; layout persistence; playback
        initial.ts               emptyState, noopActions
        demo.ts                  demo trace + demoEngine (stand-in for sed)
        recipes.ts               built-in script recipes
        sample.ts                sampleState (catalog)
      sed/
        runSed.ts                runs sed.wasm, parses its trace into steps
        runSed.check.ts          assertions against the real sed.wasm (npm run check)
        sed.d.mts                types of the generated loader
        sed.mjs, sed.wasm        GNU sed built by sed-wasm/build.sh (generated)
      logic/
        model.ts                 pure zone-layout logic
        model.check.ts           assertions for model.ts (npm run check)
        describe.ts              trace data → UI sentences
        shortcuts.ts             stepping() bounds, useShortcuts() keyboard handler
        useZoneDrag.ts           HTML5 drag of zones
```

### Page index

- `app/`: [index](app/index.md), [vite.config](app/vite.config.md)
- `app/src/`: [main](app/src/main.md), [App](app/src/App.md), [Grid](app/src/Grid.md) ([css](app/src/Grid.module.md)), [routes](app/src/routes.md), [cs](app/src/cs.md), [theme](app/src/theme.md)
- `app/src/pages/`: [GuidePage](app/src/pages/GuidePage.md) ([css](app/src/pages/GuidePage.module.md)), [DebuggerPage](app/src/pages/DebuggerPage.md), [PuzzleModal](app/src/pages/PuzzleModal.md), [AboutModal](app/src/pages/AboutModal.md), [ShareModal](app/src/pages/ShareModal.md), [CatalogPage](app/src/pages/CatalogPage.md) ([css](app/src/pages/CatalogPage.module.md))
- `app/src/shared/`: [Controls](app/src/shared/components/Controls.md) ([css](app/src/shared/components/Controls.module.md)), [Icon](app/src/shared/components/Icon.md), [List](app/src/shared/components/List.md) ([css](app/src/shared/components/List.module.md)), [Sheet](app/src/shared/components/Sheet.md) ([css](app/src/shared/components/Sheet.module.md)), [choices](app/src/shared/components/choices.md), [sed/commands](app/src/shared/sed/commands.md)
- `app/src/puzzle/`: [PuzzleView](app/src/puzzle/PuzzleView.md), [Pieces](app/src/puzzle/Pieces.md) ([css](app/src/puzzle/Pieces.module.md)), [Field](app/src/puzzle/Field.md) ([css](app/src/puzzle/Field.module.md)), [types](app/src/puzzle/types.md), [usePuzzle](app/src/puzzle/usePuzzle.md), [usePieceDrag](app/src/puzzle/usePieceDrag.md), [model](app/src/puzzle/model.md), [model.check](app/src/puzzle/model.check.md), [initial](app/src/puzzle/initial.md), [sample](app/src/puzzle/sample.md)
- `app/src/debugger/`: [DebuggerView](app/src/debugger/DebuggerView.md), [TopBar](app/src/debugger/TopBar.md)
- `app/src/debugger/zones/`: [ScriptZone](app/src/debugger/zones/ScriptZone.md), [InputZone](app/src/debugger/zones/InputZone.md), [DebuggerZone](app/src/debugger/zones/DebuggerZone.md), [StepsZone](app/src/debugger/zones/StepsZone.md)
- `app/src/debugger/components/`: [CodeEditor](app/src/debugger/components/CodeEditor.md) ([css](app/src/debugger/components/CodeEditor.module.md)), [Hero](app/src/debugger/components/Hero.md) ([css](app/src/debugger/components/Hero.module.md)), [Layout](app/src/debugger/components/Layout.md) ([css](app/src/debugger/components/Layout.module.md)), [Message](app/src/debugger/components/Message.md) ([css](app/src/debugger/components/Message.module.md)), [Output](app/src/debugger/components/Output.md) ([css](app/src/debugger/components/Output.module.md)), [Panel](app/src/debugger/components/Panel.md) ([css](app/src/debugger/components/Panel.module.md)), [Program](app/src/debugger/components/Program.md) ([css](app/src/debugger/components/Program.module.md)), [StateBox](app/src/debugger/components/StateBox.md) ([css](app/src/debugger/components/StateBox.module.md)), [Timeline](app/src/debugger/components/Timeline.md) ([css](app/src/debugger/components/Timeline.module.md)), [Toolbar](app/src/debugger/components/Toolbar.md) ([css](app/src/debugger/components/Toolbar.module.md)), [Visible](app/src/debugger/components/Visible.md) ([css](app/src/debugger/components/Visible.module.md))
- `app/src/debugger/state/`: [types](app/src/debugger/state/types.md), [useDebugger](app/src/debugger/state/useDebugger.md), [initial](app/src/debugger/state/initial.md), [demo](app/src/debugger/state/demo.md), [recipes](app/src/debugger/state/recipes.md), [sample](app/src/debugger/state/sample.md)
- `app/src/debugger/sed/`: [runSed](app/src/debugger/sed/runSed.md), [runSed.check](app/src/debugger/sed/runSed.check.md), [sed.d](app/src/debugger/sed/sed.d.md)
- `app/src/debugger/logic/`: [model](app/src/debugger/logic/model.md), [model.check](app/src/debugger/logic/model.check.md), [describe](app/src/debugger/logic/describe.md), [shortcuts](app/src/debugger/logic/shortcuts.md), [useZoneDrag](app/src/debugger/logic/useZoneDrag.md)

---

## `sed-wasm/` — GNU sed in WebAssembly

### Purpose

Builds GNU sed 4.9 with a small patch that writes a machine-readable step trace, compiled by Emscripten. The result (`sed.mjs`, `sed.wasm`) is copied to `app/src/debugger/sed/` and committed, so the app build does not need Emscripten.

| File | What |
|---|---|
| `build.sh` | downloads `sed-4.9.tar.xz` from ftp.gnu.org (only when `sed-4.9/` is missing), applies `trace.patch` (`git apply`, with `GIT_CEILING_DIRECTORIES` so the repo is not used), runs `configure` + `make sed/sed` in `docker.io/emscripten/emsdk` via podman (or docker), copies the output to `app/src/debugger/sed/` |
| `trace.patch` | changes `sed/execute.c` only |
| `.gitignore` | ignores `sed-4.9/` (sources and build tree) |

Build details: `configure --build=x86_64-pc-linux-gnu --host=wasm32-unknown-emscripten` forces cross-compiling (otherwise configure runs test programs under Node and hangs on the nanosleep/sleep tests), `--disable-nls --disable-acl --without-selinux CFLAGS=-O2`. `configure` is skipped when a `Makefile` exists. Link flags: `-sMODULARIZE -sEXPORT_ES6 -sINVOKE_RUN=0 -sFORCE_FILESYSTEM -sALLOW_MEMORY_GROWTH -sEXPORTED_RUNTIME_METHODS=callMain,FS,ENV`.

### Trace protocol (trace.patch)

Enabled by env var `SED_TRACE=<step limit>` (unset = original sed behavior; `--debug` unchanged). Records go to stdout, each as byte `\x1e` + one JSON line, interleaved in order with sed's normal output (same `FILE*`). Strings are pattern/hold bytes with `"`/`\\` escaped and bytes < 0x20 as `\u00XX`; bytes ≥ 0x80 are copied raw (UTF-8).

| Record | When | Fields |
|---|---|---|
| `{"e":"code","i":N}` | before the run, once per command (index N into the compiled program) | followed by the command printed by sed's `debug_print_command` (one or more lines) |
| `{"e":"run"}` | after the code records | — |
| `{"e":"read",…}` | after a line is read into the pattern space (start of cycle) | `line`, `p`, `h` |
| `{"e":"cmd","i":N,"skip":B,…}` | after command N finished (written when the next command starts, before autoprint, or when the cycle ends) | `skip`: address did not match (for `{`: the block was skipped, as sed implements `{` as a negated jump); `line`, `p`, `h` = state after |
| `{"e":"end",…}` | after the cycle ended (after autoprint) | `line`, `p`, `h` |
| `{"e":"limit"}` | when the next command would exceed the limit | sed then exits with status 4 (`EXIT_PANIC`) |

Output written between two records was produced by the step of the later record; appended `a`/`r` text is written when the next line is read (before its `read` record) or at the end.
