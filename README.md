# SEDid

Česky: [README.cs.md](README.cs.md)

An interactive debugger and command generator for the `sed` language. The web app shows step by step what GNU `sed` does with each line of input (pattern space, hold space, jumps, output) and lets you build a sed script from coloured pieces.

Authors: Daniel Sibolerski, Jan Gabriel Feřstek.

The app, its tests and the documentation were developed with the help of [the AI assistant Claude (the Claude Code tool) by Anthropic](https://claude.com/product/claude-code).

## Repository structure

| Folder | Contents |
|---|---|
| `app/` | the web app (React, TypeScript, Vite) |
| `sed-wasm/` | build of GNU sed 4.9 to WebAssembly with a step trace for the debugger |
| `documentation/` | project documentation in Czech (LuaLaTeX, `main.tex` + built `main.pdf`) |
| `presentation/` | presentations (Beamer) |
| `.claude/` | project rules and a wiki describing the code |

## App (`app/`)

Commands are run in the `app/` folder:

| Command | What it does |
|---|---|
| `npm install` | installs the dependencies |
| `npm run dev` | development server |
| `npm run build` | type check and production build into `dist/`; adds `dist/licenses.txt` (licenses of the libraries and fonts + GPL) and `dist/source.tar.gz` (source code of the last commit, so deploy only from a clean commit) |
| `npm run preview` | serves the built app |
| `npm test` | runs the tests (Vitest) |
| `npm run lint` | lint (oxlint) |
| `npm run format` | formatting (Prettier) |

| File / folder in `app/src/` | Contents |
|---|---|
| `main.tsx`, `App.tsx`, `routes.ts` | app start with the router, all routes, list of paths |
| `Grid.tsx` | wrapper of the whole app: top bar with the sections, place for the page, modal windows |
| `pages/` | one section = one file: Guide, Debugger, Puzzle, About, Share by link, Tour |
| `theme.css` | design tokens (colours, type, shapes, spacing, motion), fonts, reset, focus |
| `cs.ts`, `en.ts` | all UI texts in Czech and English (CZ/EN switch in the top bar), table of sed commands |
| `shared/` | what at least two sections use: generic components (`components/ui/`), language, saved tabs and share links, color scheme |
| `shared/sed/` | compiled GNU sed (`sed.wasm`, `sed.mjs`) and its run: command line split, trace parsing, steps, explanations of commands and regexes |
| `debugger/` | the debugger: state and logic, terminal, files, stepping panels |
| `guide/` | the guide: lessons, example player, reference |
| `puzzle/` | the puzzle: Blockly blocks, block → script, script → blocks |
| `tour/` | the interactive tour of the app |

## GNU sed in WebAssembly (`sed-wasm/`)

`app/src/shared/sed/sed.wasm` and `sed.mjs` are compiled GNU sed. They are in the repository, so building the app does not need Emscripten.

- `build.sh` downloads `sed-4.9.tar.xz` from ftp.gnu.org, applies `trace.patch`, compiles sed with Emscripten in a container (needs `podman` or `docker` and `curl`) and copies the result to `app/src/shared/sed/`.
- `trace.patch` changes `sed/execute.c` and `sed/compile.c` (label names): with the variable `SED_TRACE=<step limit>` set, sed writes a JSON record to stdout after each step (the command, whether it was skipped, pattern and hold space). Without the variable it behaves like the original sed.
- The patch is applied only to freshly downloaded sources. After changing the patch, delete `sed-wasm/sed-4.9/` and run `build.sh` again.

## License

© 2026 Daniel Sibolerski, Jan Gabriel Feřstek. SEDid is free software under the GNU General Public License version 3 or later (GPL-3.0-or-later) and comes with no warranty. It contains a modified GNU sed 4.9 (© Free Software Foundation). The licenses of the libraries and fonts and the full GPL text are in the file licenses.txt.

The explanations of commands and regular expressions are based on the [GNU sed manual](https://www.gnu.org/software/sed/manual/).

- Full license text: [LICENSE](LICENSE).
- On the app's website, in the same folder as the app: `licenses.txt` (licenses of the libraries and fonts, full GPL text) and `source.tar.gz` (source code of the deployed version).
- Repository: https://github.com/Danneschs/sedid
- How the modified sed (`sed.wasm`, `sed.mjs`) is built: see [GNU sed in WebAssembly](#gnu-sed-in-webassembly-sed-wasm).
