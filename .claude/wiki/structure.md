# sedid — structure

Entry point of the LLM-oriented wiki for the whole repo. One page per code file, at the **same path relative to the repo root** with the extension replaced by `.md` (`app/src/x/y.tsx` → `.claude/wiki/app/src/x/y.md`, `app/src/x/y.module.css` → `.claude/wiki/app/src/x/y.module.md`).

## Repo overview

**SEDid** — interactive debugger and command generator for the `sed` language. Semester project for the course "Formální jazyky a překladače" (ZČU FAV). Authors (per `documentation/main.tex`): Daniel Sibolerski, Jan Gabriel Feřstek.

| Work folder | What                                                                                                                                                                                                                 | Wiki                                                                                 |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------ |
| `app/`      | SEDid web app (React + Vite + TS): navbar with sections, the guide (lessons played by sed-wasm), the debugger (runs sed-wasm, steps through the run), the puzzle (Blockly), sharing by link, the app tour; design tokens, shared components | [app section](#app--sedid-web-app) below, pages under `app/`                         |
| `sed-wasm/` | Build of GNU sed 4.9 → WebAssembly with the SEDid trace patch; output goes to `app/src/shared/sed/`                                                                                                                  | [sed-wasm section](#sed-wasm--gnu-sed-in-webassembly) below (no pages: not app code) |
| `documentation/` | Project documentation in Czech, LuaLaTeX: `main.tex` (+ built `main.pdf`; `latexmk main.tex`, `.latexmkrc` sets LuaLaTeX), `fonts/` (Lexend and IBM Plex Mono TTF with their licenses, the web's fonts), `img/` (app screenshots); own `.gitignore` (`*.listing`) | no pages (not app code) |
| `presentation/` | Beamer slides in Czech: `1/main.tex`, `2/main.tex` (+ built `main.pdf`; `2/res/` images) | no pages (not app code) |

Repo root files:

| File                            | What                                                                                                                                                                                                                                                                                                                                                      |
| ------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `README.md`                     | English readme (link to the Czech one): description, authors, that Claude Code was used (link to its product page), folders (incl. `app/src/` subfolders), npm commands (incl. what `build` adds to `dist/`), sed-wasm build, license (the same notice as the About modal, the same sentence that the explanations are based on the GNU sed manual (link) + links to `LICENSE`, `licenses.txt` and `source.tar.gz` next to the app, the repo) |
| `README.cs.md`                  | the same readme in Czech (link to the English one)                                                                                                                                                                                                                                                                                                        |
| `LICENSE`                       | GNU GPL v3 text; the repo is GPL-3.0-or-later (required because `sed.wasm` is GPL GNU sed)                                                                                                                                                                                                                                                                |
| `.gitattributes`                | `app/version.txt export-subst`: `git archive` (`source.tar.gz`, GitHub's source downloads) writes the version into that file                                                                                                                                                                                                                              |
| `.github/workflows/release.yml` | on a pushed `v*` tag: checkout with all history (`fetch-depth: 0`, so `git describe` sees the tags), `npm ci`, lint, test, build in `app/`, zip of `app/dist` attached to a GitHub release                                                                                                                                                                |
| `.gitignore`                    | root ignore file (`documentation/` has its own for `*.listing`), sections: LaTeX build files (`*.aux`, `*.log`, …), app (`node_modules`, `dist`, `dist-ssr`, `*.local`, `npm-debug.log*`), `/sed-wasm/sed-4.9/`, `/.claude/settings.local.json`, editors/OS (`.vscode/*` except `extensions.json`, `.idea`, `.DS_Store`, `*.sw?`)                                                                |

---

## `app/` — SEDid web app

### Purpose

- App with sections chosen in a top navbar ([app/src/Grid.md](app/src/Grid.md)): **Průvodce SEDem** (routes `/guide/*`: 8 lessons with example players run by real sed-wasm; reference), **Debugger** (route `/debugger`, default; terminal runs sed commands on virtual files, the run is stepped through), **Skládačka** (modal opened from the navbar, or by "Do skládačky" in a guide example or the debugger with that command as blocks: blocks build a sed command with optional `-n`/`-E`, which can be copied or tried in the debugger; a pasted sed command can be turned into blocks), plus a **CZ | EN** language switch and icons **color scheme** (sun/moon), **Sdílet odkazem** (modal: share link of the saved tabs and last command) and **O programu** (About modal: about text + keyboard shortcuts).
- Current state: navbar, sections, styles (dark and light color scheme: the system's by default, switchable in the navbar); the **debugger** (`DebuggerPage` + `debugger/useDebugger.ts` + `debugger/components/`) runs terminal commands through `record` and steps through the recording (stepping, playback, breakpoints, keyboard shortcuts; terminal and files collapse when a run starts, Steps starts collapsed; Program says under each regex command what it does and what each s did in the current cycle; the step card shows the read line while the files are collapsed); files can be added, opened from the computer, renamed and removed, and files sed changes (`-i`, `w`) are written back to the tabs; the tabs are kept in localStorage. Sharing by link (navbar) opens the debugger with the saved tabs and runs the last command. The puzzle (Blockly) builds a sed command (with `-n`/`-E` checkboxes), copies it, and opens it in the debugger on the saved tabs; a sed command (pasted, or sent from a guide example or the debugger's run) is turned into blocks, with custom code blocks for what the blocks cannot express. The guide's example player runs sed through `record` (`shared/sed/`). Also present: global design tokens, generic UI components in `shared/components/ui/` (`Button`, `IconButton`, `CopyButton`, `Icon`, `Sheet`/`SheetCard`, `ShortcutList`, `Panel`, `Tag`, `NewlineText`, `Segmented`, `Checkbox`), all Czech and English texts, the sed command table, and compiled GNU sed (`sed.mjs` + `sed.wasm`) with hand-written types, which only `runSed` imports.
- All UI text exists in Czech ([app/src/cs.md](app/src/cs.md)) and English ([app/src/en.md](app/src/en.md)), the same shape (`Texts`). The navbar switch picks the language for the whole app; the choice is saved in localStorage, the first visit follows the browser language (`cs`/`sk` → CZ, else EN). `<html lang>` follows the choice ([app/src/shared/LangProvider.md](app/src/shared/LangProvider.md)).

### Stack

| Item          | Value                                                                                                                                                                                                                                                                                           |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| UI            | React 19 (`react`, `react-dom` ^19.3), function components + hooks, `StrictMode`                                                                                                                                                                                                                |
| Routing       | `react-router` ^8.5, `HashRouter` (routes after `#`, e.g. `…/#/debugger`; the server only gets the app's folder, so no `index.html` fallback; with Vite `base: "./"` the build works in any folder)                                                                                             |
| Language      | TypeScript ~7.0 (`tsc -b`), `erasableSyntaxOnly`, `verbatimModuleSyntax`, `allowImportingTsExtensions`                                                                                                                                                                                          |
| Build/dev     | Vite ^8.3 + `@vitejs/plugin-react`                                                                                                                                                                                                                                                              |
| Lint          | oxlint (plugins `react`, `typescript`, `oxc`; `react/rules-of-hooks` error, `react/only-export-components` warn); no ESLint. Respects the root `.gitignore` (so `node_modules`, `dist` are skipped)                                                                                             |
| Format        | Prettier (exact version in devDependencies), `app/.prettierrc.json`: tabs (width 4), `printWidth` 120, `bracketSameLine`; otherwise defaults (double quotes, semicolons, trailing commas). `app/.prettierignore`: `dist`, `node_modules`, `package-lock.json`, `*.md`, `src/shared/sed/sed.mjs` |
| Styles        | CSS Modules (`*.module.css`, class names scoped per component) next to each component + global tokens/reset in `src/theme.css`                                                                                                                                                                  |
| Puzzle blocks | `blockly` 13.5 (imports `blockly/core` + `blockly/msg/cs` + `blockly/msg/en`; no library blocks, own `CodeGenerator`)                                                                                                                                                                           |
| Fonts         | `@fontsource/lexend` (400/500/600, UI), `@fontsource/ibm-plex-mono` (400/500, code)                                                                                                                                                                                                             |
| Tests         | Vitest (`npm test`), tests in `app/tests/` (type-checked by `tsconfig.app.json`; `nativeSed.test.ts`, which uses Node, by `tsconfig.test.json`)                                                                                                                                                                                                                  |
| Licenses      | `generate-license-file` 4.2 (devDependency): writes `dist/licenses.txt` from the production `dependencies` of `app/package.json` after each build; `app/package.json` has `"license": "GPL-3.0-or-later"`                                                                                       |
| sed           | GNU sed 4.9 compiled to WebAssembly by Emscripten (`sed.mjs` + `sed.wasm` in `src/shared/sed/`, built by `sed-wasm/build.sh`)                                                                                                                                                                   |

### Key concepts

- **Folder rule**: code used by 2+ sections lives in `src/shared/`; code of one section lives in that section's folder (e.g. `debugger/`). Every component has its own `*.module.css` next to it; only `src/theme.css` is global.
- **Sections and routing** ([app/src/App.md](app/src/App.md)): one section = one file in `src/pages/` (routed pages and modals alike). `App` holds only routes, all inside the layout route `Grid` ([app/src/Grid.md](app/src/Grid.md): navbar + current page + modals; the same on every page). At most one modal is open (`ModalId`, [app/src/routes.md](app/src/routes.md)). Unknown paths redirect to `/debugger`.
- **Components**: visual only — props for appearance plus optional `onX` callbacks, no app state. Generic building blocks in `shared/components/ui/` (from the start, even with one user); sed-specific shared ones in `shared/components/`.
- **Texts**: components take data, not sentences; texts and the sed command table come from `cs.ts` / `en.ts` (same shape `Texts`). Components read the current language's texts with `useTexts()` ([app/src/shared/lang.md](app/src/shared/lang.md)); the language state is in `LangProvider` (context), set by the navbar switch. In the wiki, `cs.x` means key `x` of the current texts.

### Run flow (commands run in `app/`)

- `npm run dev` → Vite dev server: [app/index.md](app/index.md) → [app/src/main.md](app/src/main.md) → [app/src/App.md](app/src/App.md). `/` redirects to `/debugger`.
- `npm run build` → `tsc -b && vite build` (only `index.html` is a build input; [app/vite.config.md](app/vite.config.md)). Type-checks all of `src/`. npm then runs `postbuild`:
    - `generate-license-file --ci --overwrite` (config `app/.glf.json`) → `dist/licenses.txt`: license texts of all production dependencies (incl. the `@fontsource` fonts, OFL-1.1), then `app/license-notice.txt` (SEDid copyright, GPL notice, modified GNU sed, where the source is), then the root `LICENSE` (GPL v3);
    - `npm run source-archive` → `dist/source.tar.gz` = `git archive --prefix=sedid/ HEAD` of the whole repo (the last commit; prints a warning when the tree has uncommitted changes, skips with a message outside a git checkout).
- `npm test` → `vitest run` (tests in `app/tests/`).
- `npm run lint` → `oxlint`.
- `npm run format` → `prettier --write .` (reformats the app; `npx prettier --check .` verifies).
- `npm run preview` → `vite preview` (serves the build).
- Deploy: static files from `dist/` (incl. `licenses.txt` and `source.tar.gz`, linked from the About modal; GPL requires them next to the app); build from a clean commit so `source.tar.gz` matches the deployed code. Any folder of any static server works (relative asset URLs, routes in the hash); no rewrite rules needed.
- Runtime: `main` (decodes a share link in the hash first, listens for pasted share links) → `LangProvider` → `HashRouter` → `App` → `Grid` (navbar with the language switch + `Outlet` + `PuzzleModal` (lazy: separate chunk with Blockly, loaded on first open)/`AboutModal`/`ShareModal`): `#/guide/*` → `GuidePage`, `#/debugger` → `DebuggerPage`, `*` → redirect to `#/debugger`.

### Config and data

| What                        | Where                                                                                                                                                                                                                                                                                                                                                                                               |
| --------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| npm scripts, deps           | `app/package.json` (name `sedid`, private)                                                                                                                                                                                                                                                                                                                                                          |
| TS project refs             | `app/tsconfig.json` → `tsconfig.app.json` (`src` + `tests` without `nativeSed.test.ts`, DOM, `vite/client` types) + `tsconfig.node.json` (`vite.config.ts`, node types) + `tsconfig.test.json` (extends the app config: `tests/nativeSed.test.ts` with node types)                                                                                                                                                                                                                                                                 |
| Lint config                 | `app/.oxlintrc.json` (ignores generated `src/shared/sed/sed.mjs`)                                                                                                                                                                                                                                                                                                                                   |
| Format config               | `app/.prettierrc.json`, `app/.prettierignore`                                                                                                                                                                                                                                                                                                                                                       |
| License file config         | `app/.glf.json` (inputs `package.json`, output `dist/licenses.txt`, LF, appends `license-notice.txt` and `../LICENSE`), `app/license-notice.txt` (English notice: copyright, GPL-3.0-or-later, no warranty, modified GNU sed 4.9, source = `source.tar.gz`, repo, ftp.gnu.org)                                                                                                                      |
| Vite config                 | `app/vite.config.ts` (React plugin, chunk size warning limit)                                                                                                                                                                                                                                                                                                                                       |
| Favicon                     | `app/public/favicon.svg` (the navbar brand mark as a square: "S" in IBM Plex Mono 600 as paths, rounded square rotated −3°, viewBox 32×32; white on `#1d4ea0` (`--signal`), in a dark system scheme (`prefers-color-scheme`) `#1a1e25` on `#7fa6e8`)                                                                                                                                                |
| Design tokens               | `app/src/theme.css` (dark in `:root`, light in `:root[data-theme="light"]`)                                                                                                                                                                                                                                                                                                                         |
| UI texts, sed command table | `app/src/cs.ts` (Czech, defines `Texts`), `app/src/en.ts` (English)                                                                                                                                                                                                                                                                                                                                 |
| Browser storage             | `localStorage` keys `sed-id:files` (the debugger's file tabs), `sed-id:command` (the command a share link runs), `sed-id:log` (the terminal entries before it), `sed-id:lang` (UI language `cs`/`en`), `sed-id:tour` (`seen` once the app tour was started or turned down) and `sed-id:theme` (color scheme `light`/`dark`, also read by `index.html`), all in [session](app/src/shared/session.md) |
| Puzzle link                 | `<app URL>#/debugger?p=<base64url of deflate-raw of the sed command>`, built by `puzzleLink`, read by `readPuzzleLink` in [session](app/src/shared/session.md); [Grid](app/src/Grid.md) opens the puzzle with the command and removes the query                                                                                                                                                     |
| Share link                  | `<app URL>#/debugger?s=<base64url of deflate-raw of JSON { command, files: [name, text, …], log? }>` (the older JSON [command, name, text, …] is still read), built and read by [session](app/src/shared/session.md); the data stays in the hash, at most 1 MB unpacked                                                                                                                             |
| Tour link                   | `<app URL>#/debugger?tour` starts the app tour, `?tour=debugger`, `=puzzle`, `=guide` the tour of one part ([tour/stops](app/src/tour/stops.md)); [useTour](app/src/tour/useTour.md) removes the query                                                                                                                                                                                              |
| Version                     | build time, in `app/vite.config.ts` (`define __SEDID_VERSION__`, read by [shared/version](app/src/shared/version.md), shown in About): a release tag only for a build of a clean checkout at a `v*` tag, else a development build named by `git describe`; without git `app/version.txt` (filled in by `git archive`)                                                                               |
| Env vars                    | build only: `GITHUB_REF_TYPE`, `GITHUB_REF_NAME` (GitHub Actions; a tag build is an official version)                                                                                                                                                                                                                                                                                               |

### Source tree

```
app/
  index.html                     the only HTML entry, mounts /src/main.tsx; applies a saved light scheme before paint
  vite.config.ts                 Vite config: React plugin, chunk size warning limit, build-time version
  version.txt                    version written by git archive (export-subst), read when building without git
  tests/
    inline.test.ts               parseInline cases (Vitest)
    frames.test.ts               diffText and frames cases (Vitest)
    guide.test.ts                both languages: every lesson example runs within MAX_STEPS, reference examples print their output (Vitest)
    paths.test.ts                parseGuidePath cases (Vitest)
    lang.test.ts                 isLang, initialLang (saved choice, browser language) cases (Vitest)
    runSed.test.ts               runSed cases against real sed-wasm (Vitest)
    recordArgs.ts                test helper: runSed + parseTrace + buildRecording on named files
    record.test.ts               record cases against real sed-wasm (Vitest)
    recording.test.ts            buildRecording cases against real sed-wasm (Vitest)
    shell.test.ts                splitCommand accepted/refused tables (Vitest)
    trace.test.ts                parseTrace on synthetic streams (Vitest)
    describe.test.ts             describeCommand on printed codes and on a real sed program (Vitest)
    describeSed.test.ts          describeCommand's regex reading checked against sed-wasm: built samples must match as a whole (Vitest)
    nativeSed.test.ts            sed-wasm compared with the installed GNU sed 4.9 (Vitest, skipped without it)
    describeText.test.ts         describeText sentences in Czech and English (Vitest)
    view.test.ts                 programRows, toRun (incl. printed), terminalEntry, steppingEntry, entryLines, terminalText, shareLog against real sed-wasm (Vitest)
    tour.test.ts                 the app tour: stops, link, its example and finale in both languages, bubble position (Vitest)
    viewTransition.test.ts       transition kind on <html> with stubbed View Transitions (Vitest)
    files.test.ts                nameError, newFileName, mergeFiles cases (Vitest)
    session.test.ts              localStorage and share link cases (Vitest)
    complete.test.ts             Tab completion cases (Vitest)
    fieldMenus.test.ts           parseFlags, formatFlags, menuOptions cases (Vitest)
    scriptCheck.test.ts          checkScript against real sed-wasm (Vitest)
    sedBlocks.test.ts            headless Blockly: address block code, select fields keep their values when a stack is loaded (Vitest)
    sedCommand.test.ts           parseCommand: script, -n/-E, -e scripts, refusals (Vitest)
    fromScript.test.ts           blocksFromScript rebuilt by headless Blockly; every guide example gives the same output through the puzzle (Vitest)
  src/
    main.tsx                     bootstrap: theme.css + <LangProvider><HashRouter><App/> in StrictMode, share link decoding
    App.tsx                      all routes inside Grid
    Grid.tsx / .module.css       app wrapper: navbar (brand, tabs, CZ/EN switch, icons), page (<Outlet/>), modals; opens the puzzle from a ?p= link
    routes.ts                    URL paths of the routed sections, ModalId
    cs.ts                        all Czech UI texts, sed command names/explanations, arg labels; type Texts
    en.ts                        all English UI texts (Texts), own example data (input.txt)
    theme.css                    global: design tokens (dark default, light override), fonts, reset, focus ring, reduced motion
    pages/                       one file per section (routed page or modal)
      GuidePage.tsx / .module.css    Průvodce SEDem: menu, lessons with played examples, reference topics
      DebuggerPage.tsx / .module.css  Debugger: two-column layout over useDebugger
      PuzzleModal.tsx / .module.css  Skládačka: Blockly canvas + generated sed command (-n/-E), copy the command or a puzzle link, try in the debugger; sed command → blocks (import row, incoming); PuzzleIncoming
      AboutModal.tsx             O programu: about text + keyboard shortcuts
      TourModal.tsx / .module.css  Prohlídka aplikace: choose the tour of the whole app or of one part
      ShareModal.tsx / .module.css  Sdílet odkazem: share link of the saved tabs + last command, copy button
    shared/                      used by 2+ sections
      colorScheme.ts             dark/light color scheme: current, switch (animated) and save
      viewTransition.ts          page transitions (scheme, language) through View Transitions
      version.ts                 APP_VERSION: release tag or development build, set at build time
      session.ts                 saved tabs, command and language (localStorage); share link and puzzle link build/read
      commandInfo.ts             command name and explanation by letter (step card, Program tooltips)
      describeText.ts            describeText: the sentence of a described command from cs/en.describe words
      lang.ts                    texts by language, Lang, initialLang, LangContext, useLang, useTexts
      LangProvider.tsx           language state: saved, set as <html lang>, provided to the app
      openPuzzle.ts              OpenPuzzleContext (provided by Grid), useOpenPuzzle: open the puzzle with a command
      components/
        StepExplain.tsx / .module.css  what a step did in words: read, end of cycle, command
        TryButton.tsx              "Vyzkoušet v debuggeru" button (guide examples, puzzle)
        PuzzleButton.tsx           "Do skládačky" button (guide examples, debugger's Program)
        ui/                      generic building blocks, no sed or section knowledge
          Button.tsx / .module.css  pill button with text, optional icons and shortcut hint
          IconButton.tsx / .module.css  icon-only button
          CopyButton.tsx         button copying a text to the clipboard, confirms on itself
          Icon.tsx               inline SVG icons
          ShortcutList.tsx / .module.css  key → action list
          Sheet.tsx / .module.css  modal <dialog> and SheetCard
          Panel.tsx / .module.css  card with an optional header and collapse toggle, body scrolls by itself
          Tag.tsx / .module.css    small grey or blue label
          NewlineText.tsx / .module.css  text with newlines drawn as ↵
          Segmented.tsx / .module.css  pill with mutually exclusive choices (CZ | EN)
          Checkbox.tsx / .module.css  checkbox with its label
      sed/
        commands.ts              sed commands by group, Group/Command types, lookups
        types.ts                 SedFile, SourceLine, DebugCommand, StepEvent, StepTag, Step, Cycle, Snapshot, StepState, Recording
        sed.d.mts                types of the generated loader
        runSed.ts                runSed: runs sed-wasm with trace, files in and out
        record.ts                record: command line to sed result and recording; isExtended (-E in the arguments)
        describe.ts              describeCommand: a printed command (s, y, regex address) → data for a sentence (RegexPart, ReplPart, CommandDetail)
        regex.ts                 bracketEnd: end of a regex bracket expression (describe, puzzle fromScript and blockSpecs)
        recording.ts             buildRecording: trace to sed state after every step, cycles, output
        shell.ts                 splitCommand: terminal line to sed arguments, or a refusal code; quoteWord
        trace.ts                 parseTrace: trace stream to program (s newlines as \n), step events with output, limit flag
        sed.mjs, sed.wasm        GNU sed built by sed-wasm/build.sh (generated)
    puzzle/                      Skládačka section only
      blockSpec.ts               types of a block spec (params, code), defineBlock helper, blockType, BODY_INPUT
      blockSpecs.ts              the one table of puzzle commands (all 34) and the extra blocks (addresses line, range, pattern, last with an except box; custom code raw)
      fieldMenus.ts              flags text of s and of a /regex/ address (parseFlags, formatFlags) and dropdown options (menuOptions)
      scriptCheck.ts             checkScript / useScriptCheck: sed's error for the built script (parsed by sed-wasm without input, -E passed on)
      sedCommand.ts              parseCommand: sed command line → script + PuzzleOptions (-n, also from #n at the start; -E), or a refusal
      fromScript.ts              blocksFromScript: sed script → Blockly JSON state, custom code blocks for the rest
      FlagsField.ts / .module.css  Blockly field: flags popup (s, /regex/ address) with checkboxes, for s also the occurrence number
      SedBlocks.ts               class wrapping Blockly: registers generator + blocks per language (setLanguage), toolbox, fixed-zoom resizable flyout, grid, theme, script; shellCommand (with -n/-E)
      BlocklyWorkspace.tsx / .module.css  React host of the Blockly workspace + block box divider, onChange(script), load(state)
    tour/                        tour of the app: highlights its parts one by one over the running app
      stops.ts                   stops of every tour (scene, element), tour link, TOUR_STEP
      place.ts                   place: where the bubble goes beside the highlighted element
      useTour.ts                 useTour: running tour, its scenes (pages, puzzle), the first-visit offer
      components/
        Tour.tsx / .module.css   dimmed window with a highlight and the bubble
        Fireworks.tsx / .module.css  the end of a finished tour: black and white rockets burst into blue confetti
        TourOffer.tsx / .module.css  card offering the tour on the first visit
    guide/                       Průvodce SEDem (guide section)
      inline.ts                  parseInline: `code` and **bold** in guide texts
      frames.ts                  diffText, frames: recording to player frames (pattern diff, output source)
      useExample.ts              useExample: runs a lesson example once, frame position, playback (started by the reader)
      types.ts                   RefTopic, Example, Block, Lesson, RefRow, GuideLocation
      paths.ts                   REF_TOPICS, parseGuidePath
      components/
        GuideMenu.tsx / .module.css  menu Lekce + Příručka (collapsible below 900px)
        Inline.tsx / .module.css  renders parseInline parts
        RefTable.tsx / .module.css  reference table (syntax code + explanation)
        RefCommands.tsx / .module.css  command reference: groups, syntax, example
        LessonBody.tsx / .module.css  lesson blocks: paragraphs, remember boxes, examples via render prop
        Player.tsx / .module.css  example player: columns, diff, caption, controls, flights of text
    debugger/
      types.ts                   FileNameError, TerminalEntry, CycleRows, Run, DebuggerView
      useDebugger.ts             useDebugger: state and logic (runs commands, files, stepping, playback, shortcuts)
      view.ts                    toRun, terminalEntry, steppingEntry: what the components show from a run
      files.ts                   nameError, newFileName, mergeFiles: tab helpers
      complete.ts                complete: Tab completion of the prompt (sed, file names)
      components/                visual parts of the debugger window
        ControlBar.tsx / .module.css  bar under the navbar: run, stepping, playback, step slider
        Terminal.tsx / .module.css    dark terminal: command history with sed's output, prompt, collapsible
        FileTabs.tsx / .module.css    virtual files in tabs (add, open from the computer, rename, remove, empty state), editor with line numbers and highlighted line, collapsible
        OpenFilesDialog.tsx / .module.css  after opening files: those not read, and whether to replace tabs of the same name
        StepCard.tsx / .module.css    current step: where, explanation, pattern and hold space
        Program.tsx / .module.css     sed's parsed commands, regex commands described, what each s did in the current cycle, breakpoint toggles
        Steps.tsx / .module.css       steps grouped by cycle, collapsible, current one
```

### Page index

- `app/`: [index](app/index.md), [vite.config](app/vite.config.md)
- `app/src/`: [main](app/src/main.md), [App](app/src/App.md), [Grid](app/src/Grid.md) ([css](app/src/Grid.module.md)), [routes](app/src/routes.md), [cs](app/src/cs.md), [en](app/src/en.md), [theme](app/src/theme.md)
- `app/src/pages/`: [GuidePage](app/src/pages/GuidePage.md) ([css](app/src/pages/GuidePage.module.md)), [DebuggerPage](app/src/pages/DebuggerPage.md) ([css](app/src/pages/DebuggerPage.module.md)), [PuzzleModal](app/src/pages/PuzzleModal.md) ([css](app/src/pages/PuzzleModal.module.md)), [AboutModal](app/src/pages/AboutModal.md), [ShareModal](app/src/pages/ShareModal.md) ([css](app/src/pages/ShareModal.module.md)), [TourModal](app/src/pages/TourModal.md) ([css](app/src/pages/TourModal.module.md))
- `app/src/shared/`: [colorScheme](app/src/shared/colorScheme.md), [viewTransition](app/src/shared/viewTransition.md), [session](app/src/shared/session.md), [version](app/src/shared/version.md), [lang](app/src/shared/lang.md), [commandInfo](app/src/shared/commandInfo.md), [describeText](app/src/shared/describeText.md), [LangProvider](app/src/shared/LangProvider.md), [openPuzzle](app/src/shared/openPuzzle.md), [StepExplain](app/src/shared/components/StepExplain.md) ([css](app/src/shared/components/StepExplain.module.md)), [TryButton](app/src/shared/components/TryButton.md), [PuzzleButton](app/src/shared/components/PuzzleButton.md), [sed/commands](app/src/shared/sed/commands.md), [sed/types](app/src/shared/sed/types.md), [sed/sed.d](app/src/shared/sed/sed.d.md), [sed/runSed](app/src/shared/sed/runSed.md), [sed/record](app/src/shared/sed/record.md), [sed/recording](app/src/shared/sed/recording.md), [sed/shell](app/src/shared/sed/shell.md), [sed/trace](app/src/shared/sed/trace.md), [sed/describe](app/src/shared/sed/describe.md), [sed/regex](app/src/shared/sed/regex.md)
- `app/src/shared/components/ui/`: [Button](app/src/shared/components/ui/Button.md) ([css](app/src/shared/components/ui/Button.module.md)), [IconButton](app/src/shared/components/ui/IconButton.md) ([css](app/src/shared/components/ui/IconButton.module.md)), [CopyButton](app/src/shared/components/ui/CopyButton.md), [Icon](app/src/shared/components/ui/Icon.md), [ShortcutList](app/src/shared/components/ui/ShortcutList.md) ([css](app/src/shared/components/ui/ShortcutList.module.md)), [Sheet](app/src/shared/components/ui/Sheet.md) ([css](app/src/shared/components/ui/Sheet.module.md)), [Panel](app/src/shared/components/ui/Panel.md) ([css](app/src/shared/components/ui/Panel.module.md)), [Tag](app/src/shared/components/ui/Tag.md) ([css](app/src/shared/components/ui/Tag.module.md)), [NewlineText](app/src/shared/components/ui/NewlineText.md) ([css](app/src/shared/components/ui/NewlineText.module.md)), [Segmented](app/src/shared/components/ui/Segmented.md) ([css](app/src/shared/components/ui/Segmented.module.md)), [Checkbox](app/src/shared/components/ui/Checkbox.md) ([css](app/src/shared/components/ui/Checkbox.module.md))
- `app/src/tour/`: [stops](app/src/tour/stops.md), [place](app/src/tour/place.md), [useTour](app/src/tour/useTour.md), [Tour](app/src/tour/components/Tour.md) ([css](app/src/tour/components/Tour.module.md)), [Fireworks](app/src/tour/components/Fireworks.md) ([css](app/src/tour/components/Fireworks.module.md)), [TourOffer](app/src/tour/components/TourOffer.md) ([css](app/src/tour/components/TourOffer.module.md))
- `app/src/guide/`: [inline](app/src/guide/inline.md), [frames](app/src/guide/frames.md), [useExample](app/src/guide/useExample.md), [types](app/src/guide/types.md), [paths](app/src/guide/paths.md), [GuideMenu](app/src/guide/components/GuideMenu.md) ([css](app/src/guide/components/GuideMenu.module.md)), [Inline](app/src/guide/components/Inline.md) ([css](app/src/guide/components/Inline.module.md)), [RefTable](app/src/guide/components/RefTable.md) ([css](app/src/guide/components/RefTable.module.md)), [RefCommands](app/src/guide/components/RefCommands.md) ([css](app/src/guide/components/RefCommands.module.md)), [LessonBody](app/src/guide/components/LessonBody.md) ([css](app/src/guide/components/LessonBody.module.md)), [Player](app/src/guide/components/Player.md) ([css](app/src/guide/components/Player.module.md))
- `app/tests/`: [inline.test](app/tests/inline.test.md), [frames.test](app/tests/frames.test.md), [guide.test](app/tests/guide.test.md), [paths.test](app/tests/paths.test.md), [lang.test](app/tests/lang.test.md), [recordArgs](app/tests/recordArgs.md), [record.test](app/tests/record.test.md), [recording.test](app/tests/recording.test.md), [runSed.test](app/tests/runSed.test.md), [shell.test](app/tests/shell.test.md), [trace.test](app/tests/trace.test.md), [describe.test](app/tests/describe.test.md), [describeSed.test](app/tests/describeSed.test.md), [describeText.test](app/tests/describeText.test.md), [view.test](app/tests/view.test.md), [viewTransition.test](app/tests/viewTransition.test.md), [files.test](app/tests/files.test.md), [complete.test](app/tests/complete.test.md), [session.test](app/tests/session.test.md), [fieldMenus.test](app/tests/fieldMenus.test.md), [sedBlocks.test](app/tests/sedBlocks.test.md), [scriptCheck.test](app/tests/scriptCheck.test.md), [sedCommand.test](app/tests/sedCommand.test.md), [fromScript.test](app/tests/fromScript.test.md), [tour.test](app/tests/tour.test.md)
- `app/src/puzzle/`: [blockSpec](app/src/puzzle/blockSpec.md), [blockSpecs](app/src/puzzle/blockSpecs.md), [fieldMenus](app/src/puzzle/fieldMenus.md), [FlagsField](app/src/puzzle/FlagsField.md) ([css](app/src/puzzle/FlagsField.module.md)), [scriptCheck](app/src/puzzle/scriptCheck.md), [sedCommand](app/src/puzzle/sedCommand.md), [fromScript](app/src/puzzle/fromScript.md), [SedBlocks](app/src/puzzle/SedBlocks.md), [BlocklyWorkspace](app/src/puzzle/BlocklyWorkspace.md) ([css](app/src/puzzle/BlocklyWorkspace.module.md))
- `app/src/debugger/`: [types](app/src/debugger/types.md), [useDebugger](app/src/debugger/useDebugger.md), [view](app/src/debugger/view.md), [files](app/src/debugger/files.md), [complete](app/src/debugger/complete.md), [ControlBar](app/src/debugger/components/ControlBar.md) ([css](app/src/debugger/components/ControlBar.module.md)), [Terminal](app/src/debugger/components/Terminal.md) ([css](app/src/debugger/components/Terminal.module.md)), [FileTabs](app/src/debugger/components/FileTabs.md) ([css](app/src/debugger/components/FileTabs.module.md)), [OpenFilesDialog](app/src/debugger/components/OpenFilesDialog.md) ([css](app/src/debugger/components/OpenFilesDialog.module.md)), [StepCard](app/src/debugger/components/StepCard.md) ([css](app/src/debugger/components/StepCard.module.md)), [Program](app/src/debugger/components/Program.md) ([css](app/src/debugger/components/Program.module.md)), [Steps](app/src/debugger/components/Steps.md) ([css](app/src/debugger/components/Steps.module.md))

---

## `sed-wasm/` — GNU sed in WebAssembly

### Purpose

Builds GNU sed 4.9 with a small patch that writes a machine-readable step trace, compiled by Emscripten. The result (`sed.mjs`, `sed.wasm`) is copied to `app/src/shared/sed/` and committed, so the app build does not need Emscripten.

| File          | What                                                                                                                                                                                                                                                                                                                                                                                                                                         |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `build.sh`    | downloads `sed-4.9.tar.xz` from ftp.gnu.org (only when `sed-4.9/` is missing), applies `trace.patch` (`git apply`, with `GIT_CEILING_DIRECTORIES` so the repo is not used), runs `configure` + `make sed/sed` in `docker.io/emscripten/emsdk` via podman (or docker), copies the output to `app/src/shared/sed/`                                                                                                                             |
| `trace.patch` | changes `sed/execute.c` (the trace; in the WebAssembly build (`__EMSCRIPTEN__`) `popen`/`pclose` of `e` and `s///e` are replaced: no command runs, its output is the placeholder `$(command)\n` read from a `tmpfile()`, plus a `shell` trace record when `SED_TRACE` is set, because a browser has no shell) and `sed/compile.c` (keeps label names when `SED_TRACE` is set, as `--debug` does); both files carry a GPL modification notice |

Build details: `configure --build=x86_64-pc-linux-gnu --host=wasm32-unknown-emscripten` forces cross-compiling (otherwise configure runs test programs under Node and hangs on the nanosleep/sleep tests), `--disable-nls --disable-acl --without-selinux CFLAGS=-O2`. `configure` is skipped when a `Makefile` exists. The patch is applied only to a freshly downloaded tree: after changing `trace.patch`, delete `sed-4.9/` and run `build.sh` again. Link flags: `-sMODULARIZE -sEXPORT_ES6 -sINVOKE_RUN=0 -sFORCE_FILESYSTEM -sALLOW_MEMORY_GROWTH -sEXPORTED_RUNTIME_METHODS=callMain,FS,ENV`.

### Trace protocol (trace.patch)

Enabled by env var `SED_TRACE=<step limit>` (unset = original sed behavior; `--debug` unchanged). Records go to stdout, each as byte `\x1e` + one JSON line, interleaved in order with sed's normal output (same `FILE*`). Strings (pattern/hold space, file name) are raw bytes with `"`/`\\` escaped and bytes < 0x20 as `\u00XX`; bytes ≥ 0x80 are copied raw (UTF-8).

| Record                         | When                                                                                                      | Fields                                                                                                                                                                                                               |
| ------------------------------ | --------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `{"e":"code","i":N,"c":"X"}`   | before the run, once per command (index N into the compiled program)                                      | `c`: the command letter (`G`, `s`, `:`, `{`, `}`, …); followed by the command printed by sed's `debug_print_command` (one or more lines). Labels are printed by name: `:end`, `b end` (`b` with no label prints `b`) |
| `{"e":"run"}`                  | after the code records                                                                                    | —                                                                                                                                                                                                                    |
| `{"e":"read",…}`               | after a line is read into the pattern space (start of cycle)                                              | `f`, `line`, `p`, `h`                                                                                                                                                                                                |
| `{"e":"cmd","i":N,"skip":B,…}` | after command N finished (written when the next command starts, before autoprint, or when the cycle ends) | `skip`: address did not match (for `{`: the block was skipped, as sed implements `{` as a negated jump); `f`, `line`, `p`, `h` = state after                                                                         |
| `{"e":"end",…}`                | after the cycle ended (after autoprint)                                                                   | `f`, `line`, `p`, `h`                                                                                                                                                                                                |
| `{"e":"limit"}`                | when the next command would exceed the limit                                                              | sed then exits with status 4 (`EXIT_PANIC`)                                                                                                                                                                          |
| `{"e":"shell"}`                | in the WebAssembly build, when an `e` command or `s///e` would start a shell (in the middle of the step)  | —                                                                                                                                                                                                                    |

State fields, in this order: `f` = sed's current input file name (`"-"` for stdin; the name the `F` command prints: when a `$` address is tested on the last line of a file, sed opens the next file to look for more input, so the later records of that cycle carry the next file's name; not with `-s`/`-i`), `line` = line number, `p` = pattern space, `h` = hold space. Example: `{"e":"read","f":"vstup.txt","line":1,"p":"A","h":""}`.

Output written between two records was produced by the step of the later record; appended `a`/`r` text is written when the next line is read (before its `read` record) or at the end.
