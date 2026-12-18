# sed-id — project instructions

SEDid: interactive debugger and command generator for the `sed` language. The project structure is described in the wiki (`.claude/wiki/structure.md`), not here.

## Project rules and conventions
- Read the project wiki in `.claude/wiki/` first, before the code (see below).
- When some part of the app is done, propose changes to the wiki first.
- Lint with `npm run lint` (oxlint). Format with Prettier: `npm run format` (project config, matching the user's editor settings). Do not add ESLint.
- Run npm commands inside `app/`. Before finishing, run `npm run build` (type check + build).
- All UI text lives only in `app/src/cs.ts` (Czech) and `app/src/en.ts` (English), the same shape `Texts`; a new text goes into both. Components read the current language's texts via `useTexts()` (`app/src/shared/lang.ts`). Logic sends data (event kinds, notice codes), never finished sentences; the UI composes text from the texts.
- Code used by two or more sections goes to the shared folder; code of one section stays in that section's folder. Move it to the shared folder when a second section starts using it.
- One section = one page file (default export), including sections shown as a modal. The app routes only list pages; the wrapper (navbar, page area, modals) is one component.
- Components are visual only: props for appearance plus optional `onX` callbacks, no app state. Reading texts via `useTexts()` is the one allowed context.
- Generic UI building blocks (buttons, icons, panels, tags, modals: nothing sed- or section-specific) live in `app/src/shared/components/ui/` from the start, even with one user. Reuse them before writing a new `<button>` or card; when a section needs a variant, add a prop to the shared component instead of overriding its styles from outside. A component file is named after the component it exports.
- Every component has its own CSS module next to it; only the theme stylesheet is global.
- Do not read .env files.

## Code comments
- Comments are for humans reading the code. Write them in English (UI texts in `cs.ts` and `en.ts` are content, not comments).
- Put a `/** … */` doc comment on every exported function, component, hook, type and constant, and on private code whose purpose is not obvious. Document props fields whose meaning is not obvious from the name.
- Content: purpose, contract, edge cases and the *why*. Do not restate what the code says. Usually one line; more only when the behavior needs it.
- Use inline `//` (or `/* */` in CSS) only to explain non-obvious decisions: browser quirks, ordering constraints, workarounds.
- Do not copy the wiki into comments. The wiki holds the detailed documentation; comments stay short.
- When you change code, update its comments in the same change.

## Project wiki (`.claude/wiki/`)

`.claude/wiki/structure.md` is a LLM-oriented description of the codebase. Use it instead of exploring the code blindly.

### How to use it
1. Read `.claude/wiki/structure.md` first (it is the entry point). It holds the basics -- purpose, stack, run flow, config/data locations -- the source tree with a one-line description per file, and an index of pages.
2. Every code file has its own page at the same path relative to the repo root (work folder kept), with the extension replaced by `.md` (`app/src/x/y.tsx` -> `.claude/wiki/app/src/x/y.md`, `app/src/x/y.module.css` -> `.claude/wiki/app/src/x/y.module.md`). Read the pages for the files relevant to your task before opening or editing the code. Open the code only when you need exact text (signatures, texts, styles) or to verify something.
3. Trust the wiki for architecture, contracts and behavior, but if it contradicts the code, the code is right: fix the wiki page.

### Keeping it current
- When you add, remove, rename or change a code file, update its wiki page in the same change. Add or remove the matching line in the `structure.md` tree and index. Keep the 1:1 mirror: one page per code file (`.ts`, `.tsx`, `.css`, `.html`), same path and name.
- Update `structure.md` when the basics change (stack, run flow, env vars, config/data locations). A new work folder gets a row in the work-folder table and its own section in `structure.md`.

### How to write it (when asked to create or extend a wiki)
- `structure.md`: short, one per repo. Repo overview listing the work folders, then per work folder: purpose, stack, key concepts, run flow, config/data table, annotated source tree, page index. No per-function detail.
- File page: describe only what exists, in detail, so someone who never sees the code can understand it. Cover:
  - the file's role;
  - every public class and function (signature, behavior, return and failure values);
  - constants, enums and schemas;
  - side effects (browser storage, files, env vars, logs);
  - state keys, error contracts and who calls or uses it.
  Link related pages. Quote verbatim only what must be exact (UI texts, schemas).
- Do not put TODOs, recommendations, planned features, or "how to extend" advice in the wiki. It is documentation of the current state only.
- Write it from reading the source files, including their comments. Don't guess. Mark things the code doesn't show as unknown, not invented.
- Keep pages dense and factual: tables and bullet lists, no filler. Write the wiki in English.
