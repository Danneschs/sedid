# sed-id — structure

Entry point of the LLM-oriented wiki for the whole repo. One page per code file, at the **same path relative to the repo root** with the extension replaced by `.md` (`app/src/x/y.tsx` → `.claude/wiki/app/src/x/y.md`, `app/src/x/y.module.css` → `.claude/wiki/app/src/x/y.module.md`).

## Repo overview

**SEDid** — interactive debugger and command generator for the `sed` language. Semester project for the course "Formální jazyky a překladače" (ZČU FAV). Authors (per `pres1/main.tex`): Daniel Sibolerski, Jan Gabriel Feřstek.

| Work folder | What | Wiki |
|---|---|---|
| `app/` | sed debugger web app (React + Vite + TS) | [app section](#app--sed-debugger) below, pages under `app/` |
| `pres1/` | Beamer slides `main.tex` (+ built `main.pdf`): "SEDid — Interaktivní debugger a generátor příkazů jazyka SED", Czech | no pages (not app code) |

Repo root: `.gitignore` ignores LaTeX build files (`*.aux`, `*.log`, `*.nav`, `*.out`, `*.snm`, `*.toc`, `*.vrb`, `*.synctex.gz`, …). Git branches: `main`, `ui-debugger`.

---

## `app/` — sed debugger

### Purpose

- Browser tool that shows step by step what GNU `sed` does with each input line (pattern space, hold space, jumps, output).
- Current state: **UI only**. Every UI action works on real state, but running sed is faked: `Spustit` (Run) loads a hand-written trace of `1!G;h;$!d` on input `A\nB\nC` (`demoEngine` in [app/src/debugger/demo.md](app/src/debugger/demo.md)). The planned sed.wasm integration replaces `demoEngine` and its calls in `useDebugger`; components stay unchanged.
- Not implemented yet (per `app/README.md`): real sed, text → puzzle pieces conversion (only pieces → text exists), auto-saving script/input, share by link (button shows "not connected" notice), moving zones by keyboard.
- All UI text is Czech (`<html lang="cs">`), centralized in [app/src/cs.md](app/src/cs.md).

### Stack

| Item | Value |
|---|---|
| UI | React 19 (`react`, `react-dom` ^19.3), function components + hooks, `StrictMode` |
| Language | TypeScript ~7.0 (`tsc -b`), `erasableSyntaxOnly`, `verbatimModuleSyntax`, `allowImportingTsExtensions` |
| Build/dev | Vite ^8.3 + `@vitejs/plugin-react` |
| Lint | oxlint (plugins `react`, `typescript`, `oxc`; `react/rules-of-hooks` error, `react/only-export-components` warn) — no ESLint/Prettier config in repo |
| Styles | CSS Modules (`*.module.css`) + global tokens in `src/styles/theme.css` |
| Fonts | `@fontsource/lexend` (400/500/600, UI), `@fontsource/ibm-plex-mono` (400/500, code) |
| Tests | none; `npm run check` runs plain assertions with Node's `--experimental-strip-types` |

### Key concepts

- **State/actions contract** ([app/src/debugger/types.md](app/src/debugger/types.md)): the whole UI is driven by `DebuggerState` (what to show) and `DebuggerActions` (what the user did). Logic sends data, not sentences: a step is a `StepEvent` (`read` / `command` / `endCycle`), a message is a `Notice` with a code. Text is composed by the UI ([app/src/debugger/describe.md](app/src/debugger/describe.md), [app/src/cs.md](app/src/cs.md)).
- **Design system** (`src/components/`): presentational components only — props for appearance plus optional `onX` callbacks, no app state. Without `onX`, inputs render read-only.
- **Debugger window** (`src/debugger/`): composes components into 4 **zones** (`script`, `input`, `debugger`, `steps`) arranged in a user-editable **layout** (columns of zones; drag, resize, collapse), plus a top bar and two modal sheets (puzzle, about).
- **Puzzle (Skládačka)**: block-based script editor. Pieces form a tree (`PuzzleNode`, `{` blocks have children); every change regenerates `state.script` via `toScript` ([app/src/debugger/model.md](app/src/debugger/model.md)).
- **Trace**: a run is a list of `Snapshot`s (state after each step) grouped into cycles; the UI shows the current snapshot, timeline, program with breakpoints and output.

### Run flow (commands run in `app/`)

- `npm run dev` → Vite dev server. `/` = app ([app/index.md](app/index.md) → [app/src/main.md](app/src/main.md) → [app/src/App.md](app/src/App.md)), `/catalog.html` = design-system catalog ([app/catalog.md](app/catalog.md) → [app/src/catalog/main.md](app/src/catalog/main.md)); catalog is dev-only, not part of the build.
- `npm run build` → `tsc -b && vite build` (only `index.html` is a build input; [app/vite.config.md](app/vite.config.md)).
- `npm run lint` → `oxlint`.
- `npm run check` → `node --experimental-strip-types --no-warnings src/debugger/model.check.ts` ([app/src/debugger/model.check.md](app/src/debugger/model.check.md)).
- `npm run preview` → `vite preview`.
- Runtime: `App` → `useDebugger()` returns `{ state, actions }` → `<DebuggerView state actions />`.

### Config and data

| What | Where |
|---|---|
| npm scripts, deps | `app/package.json` |
| TS project refs | `app/tsconfig.json` → `tsconfig.app.json` (`src`, DOM, `vite/client` types) + `tsconfig.node.json` (`vite.config.ts`, node types) |
| Lint config | `app/.oxlintrc.json` |
| Vite config | `app/vite.config.ts` |
| Favicon | `app/public/favicon.svg` |
| Design tokens | `app/src/styles/theme.css` |
| UI texts, sed command table | `app/src/cs.ts` |
| Browser storage | `localStorage["sed-debugger:layout"]` = JSON `Layout` (zone layout only); probe key `sed-debugger:layout:test` |
| Env vars | none |

### Source tree

```
app/
  index.html                     app HTML entry, mounts /src/main.tsx
  catalog.html                   catalog HTML entry, mounts /src/catalog/main.tsx (dev only)
  vite.config.ts                 Vite config: React plugin only
  src/
    main.tsx                     app bootstrap: theme.css + <App/> in StrictMode
    App.tsx                      useDebugger() → DebuggerView
    cs.ts                        all Czech UI texts, sed command names/explanations, arg labels
    styles/
      theme.css                  design tokens, fonts, reset, focus ring, reduced motion
    components/                  design system (presentational)
      CodeEditor.tsx / .module.css   textarea with line-number gutter and error line
      Controls.tsx / .module.css     Button, IconButton, ButtonGroup, TogglePill, Select, Tabs, Chip, CodeChip, ContextPill
      Field.tsx / .module.css        labelled text Field, ChoicePills (radio pills)
      Hero.tsx / .module.css         main "what just happened" sentence + progress bar
      Icon.tsx                       inline SVG icon set
      Layout.tsx / .module.css       Shell, Columns, Column, ZoneSlot, Splitter, Split, Stack, Subsection
      List.tsx / .module.css         EmptyNote, ItemList, ShortcutList
      Message.tsx / .module.css      info/warn/error message bar
      Output.tsx / .module.css       output area with highlighted fresh output
      Panel.tsx / .module.css        zone panel (collapsible header) and Rail
      Program.tsx / .module.css      program lines with breakpoint toggles
      Sheet.tsx / .module.css        modal <dialog> and SheetCard
      StateBox.tsx / .module.css     pattern/hold space value box
      Timeline.tsx / .module.css     steps grouped by cycle
      Toolbar.tsx / .module.css      Brand, ActionBar, OptionsRow
      Visible.tsx / .module.css      renders invisible chars as symbols
      puzzle/
        Puzzle.tsx               puzzle pieces, block, drop gap, palette, canvas, settings, window
        puzzle.module.css        puzzle styles (group colors, notch/tab shapes)
    debugger/                    debugger window: state, logic, zones
      types.ts                   DebuggerState / DebuggerActions contract and data types
      useDebugger.ts             state hook implementing all actions; layout persistence; playback
      initial.ts                 emptyState, noopActions
      demo.ts                    demo trace + demoEngine (stand-in for sed)
      model.ts                   pure logic: zone moves, puzzle tree ops, pieces → script text
      model.check.ts             assertions for model.ts (npm run check)
      describe.ts                trace data → UI sentences
      commands.ts                sed command palette by group, Command type, lookups
      choices.ts                 label map → Choice[]
      recipes.ts                 built-in script recipes
      shortcuts.ts               stepping() bounds, useShortcuts() keyboard handler
      useZoneDrag.ts             HTML5 drag of zones
      usePieceDrag.ts            HTML5 drag of puzzle pieces
      DebuggerView.tsx           whole window: top bar, columns, splitters, zones, sheets
      TopBar.tsx                 action bar, options row, notices
      ScriptZone.tsx             Script zone (text / blocks / recipes / library)
      InputZone.tsx              Input zone (text / files)
      DebuggerZone.tsx           Debugger zone (hero, program, states, output)
      StepsZone.tsx              Steps zone (timeline)
      PuzzleSheet.tsx            puzzle modal + PuzzleContent
      AboutSheet.tsx             About modal with shortcut list
    catalog/                     dev-only design-system catalog
      main.tsx                   catalog bootstrap
      Catalog.tsx                catalog page
      catalog.module.css         catalog page styles
      sample.ts                  sampleState (example DebuggerState)
```

### Page index

- `app/`: [index](app/index.md), [catalog](app/catalog.md), [vite.config](app/vite.config.md)
- `app/src/`: [main](app/src/main.md), [App](app/src/App.md), [cs](app/src/cs.md), [styles/theme](app/src/styles/theme.md)
- `app/src/components/`: [CodeEditor](app/src/components/CodeEditor.md) ([css](app/src/components/CodeEditor.module.md)), [Controls](app/src/components/Controls.md) ([css](app/src/components/Controls.module.md)), [Field](app/src/components/Field.md) ([css](app/src/components/Field.module.md)), [Hero](app/src/components/Hero.md) ([css](app/src/components/Hero.module.md)), [Icon](app/src/components/Icon.md), [Layout](app/src/components/Layout.md) ([css](app/src/components/Layout.module.md)), [List](app/src/components/List.md) ([css](app/src/components/List.module.md)), [Message](app/src/components/Message.md) ([css](app/src/components/Message.module.md)), [Output](app/src/components/Output.md) ([css](app/src/components/Output.module.md)), [Panel](app/src/components/Panel.md) ([css](app/src/components/Panel.module.md)), [Program](app/src/components/Program.md) ([css](app/src/components/Program.module.md)), [Sheet](app/src/components/Sheet.md) ([css](app/src/components/Sheet.module.md)), [StateBox](app/src/components/StateBox.md) ([css](app/src/components/StateBox.module.md)), [Timeline](app/src/components/Timeline.md) ([css](app/src/components/Timeline.module.md)), [Toolbar](app/src/components/Toolbar.md) ([css](app/src/components/Toolbar.module.md)), [Visible](app/src/components/Visible.md) ([css](app/src/components/Visible.module.md))
- `app/src/components/puzzle/`: [Puzzle](app/src/components/puzzle/Puzzle.md), [puzzle.module](app/src/components/puzzle/puzzle.module.md)
- `app/src/debugger/` logic: [types](app/src/debugger/types.md), [useDebugger](app/src/debugger/useDebugger.md), [initial](app/src/debugger/initial.md), [demo](app/src/debugger/demo.md), [model](app/src/debugger/model.md), [model.check](app/src/debugger/model.check.md), [describe](app/src/debugger/describe.md), [commands](app/src/debugger/commands.md), [choices](app/src/debugger/choices.md), [recipes](app/src/debugger/recipes.md), [shortcuts](app/src/debugger/shortcuts.md), [useZoneDrag](app/src/debugger/useZoneDrag.md), [usePieceDrag](app/src/debugger/usePieceDrag.md)
- `app/src/debugger/` views: [DebuggerView](app/src/debugger/DebuggerView.md), [TopBar](app/src/debugger/TopBar.md), [ScriptZone](app/src/debugger/ScriptZone.md), [InputZone](app/src/debugger/InputZone.md), [DebuggerZone](app/src/debugger/DebuggerZone.md), [StepsZone](app/src/debugger/StepsZone.md), [PuzzleSheet](app/src/debugger/PuzzleSheet.md), [AboutSheet](app/src/debugger/AboutSheet.md)
- `app/src/catalog/`: [main](app/src/catalog/main.md), [Catalog](app/src/catalog/Catalog.md), [catalog.module](app/src/catalog/catalog.module.md), [sample](app/src/catalog/sample.md)
