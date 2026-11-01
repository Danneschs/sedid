# sed-id — structure

Entry point of the LLM-oriented wiki for the whole repo. One page per code file, at the **same path relative to the repo root** with the extension replaced by `.md` (`app/src/x/y.tsx` → `.claude/wiki/app/src/x/y.md`, `app/src/x/y.module.css` → `.claude/wiki/app/src/x/y.module.md`).

## Repo overview

**SEDid** — interactive debugger and command generator for the `sed` language. Semester project for the course "Formální jazyky a překladače" (ZČU FAV). Authors (per `pres1/main.tex`): Daniel Sibolerski, Jan Gabriel Feřstek.

| Work folder | What | Wiki |
|---|---|---|
| `app/` | SEDid web app: sed debugger + (planned) guide and puzzle (React + Vite + TS) | [app section](#app--sedid-web-app) below, pages under `app/` |
| `pres1/` | Beamer slides `main.tex` (+ built `main.pdf`): "SEDid — Interaktivní debugger a generátor příkazů jazyka SED", Czech | no pages (not app code) |

Repo root: `.gitignore` ignores LaTeX build files (`*.aux`, `*.log`, `*.nav`, `*.out`, `*.snm`, `*.toc`, `*.vrb`, `*.synctex.gz`, …). Git branches: `main`, `ui-debugger`.

---

## `app/` — SEDid web app

### Purpose

- App with sections chosen in a top navbar ([app/src/Grid.md](app/src/Grid.md)): **Průvodce SEDem** (route `/guide`, placeholder), **Debugger** (route `/debugger`, default), **Skládačka** (puzzle in a modal, opened from the navbar), plus icons **Sdílet odkazem** (modal, placeholder) and **O programu** (About modal).
- Debugger: shows step by step what GNU `sed` does with each input line (pattern space, hold space, jumps, output).
- Puzzle: builds a sed script from colored pieces; the resulting script is shown under the canvas. It is not connected to the debugger.
- Current state: **UI only**. Every UI action works on real state, but running sed is faked: `Spustit` (Run) loads a hand-written trace of `1!G;h;$!d` on input `A\nB\nC` (`demoEngine` in [app/src/debugger/state/demo.md](app/src/debugger/state/demo.md)). The planned sed.wasm integration replaces `demoEngine` and its calls in `useDebugger`; components stay unchanged.
- Not implemented yet: real sed, text → puzzle pieces conversion (only pieces → text exists), puzzle → debugger transfer, auto-saving script/input/pieces, share by link (modal is a placeholder), moving zones by keyboard, guide content.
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
- `npm run check` → `node --experimental-strip-types --no-warnings` on [src/debugger/logic/model.check.ts](app/src/debugger/logic/model.check.md) (zone layout), then [src/puzzle/model.check.ts](app/src/puzzle/model.check.md) (piece tree, script text).
- `npm run preview` → `vite preview` (serves the build, with `index.html` fallback for deep links).
- Deploy: static files from `dist/`; the server needs an `index.html` fallback for unknown paths (e.g. nginx `try_files $uri /index.html`).
- Runtime: `main` → `BrowserRouter` → `App` (`useDebugger()` → `{ state, actions }`) → `Grid` (navbar + `Outlet` + `PuzzleModal`/`AboutModal`/`ShareModal`): `/guide` → `GuidePage`, `/debugger` → `DebuggerPage` → `DebuggerView`, `/catalog` (dev) → `CatalogPage`, `*` → redirect to `/debugger`.

### Config and data

| What | Where |
|---|---|
| npm scripts, deps | `app/package.json` |
| TS project refs | `app/tsconfig.json` → `tsconfig.app.json` (`src`, DOM, `vite/client` types) + `tsconfig.node.json` (`vite.config.ts`, node types) |
| Lint config | `app/.oxlintrc.json` |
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
- `app/src/debugger/logic/`: [model](app/src/debugger/logic/model.md), [model.check](app/src/debugger/logic/model.check.md), [describe](app/src/debugger/logic/describe.md), [shortcuts](app/src/debugger/logic/shortcuts.md), [useZoneDrag](app/src/debugger/logic/useZoneDrag.md)
