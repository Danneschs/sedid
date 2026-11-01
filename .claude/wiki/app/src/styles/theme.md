# src/styles/theme.css

Global stylesheet: design tokens, fonts, reset. Imported by [../main.md](../main.md) and [../catalog/main.md](../catalog/main.md). Comment rule: every color has exactly one role.

## Font imports
`@fontsource/lexend` 400/500/600, `@fontsource/ibm-plex-mono` 400/500.

## Tokens (`:root`)

| Group | Token = value — role |
|---|---|
| Neutral surfaces (cool blue-grey "notebook") | `--paper #d9dfe7` page bg · `--surface #ffffff` zones, cards · `--sunken #edf0f4` fields, code, tabs · `--ink #16191f` text, dark pills · `--graphite #525c68` secondary text, icons · `--rule #d3d9e1` fine dividers, disabled · `--rule-strong #aab4c1` invisible chars |
| Single accent ("school ink") | `--signal #1d4ea0` main action, enabled options, focus, links · `--signal-hover #163f84` · `--signal-soft #e4ebf7` |
| Highlighter (only "you are here" and "changed") | `--marker #ffe14d` · `--marker-hover #ffd61f` · `--marker-edge #c9a300` progress bar |
| sed states | `--pattern #0b7556` · `--pattern-soft #dcf0e7` · `--hold #7a3aa6` · `--hold-soft #f1e6f8` |
| Breakpoints, errors, delete | `--stop #c3302a` · `--stop-soft #fbe9e7` · `--warn-soft #fff3d1` |
| Puzzle groups (white text ≥ 4.5:1) | `--g-edit #0b7556` · `--g-print #1d63b0` · `--g-hold #7a3aa6` · `--g-flow #b0500c` · `--g-jump #b3305f` · `--g-file #4f5b69` · `--g-struct #806300` |
| Typography | `--font-ui 'Lexend', system-ui, sans-serif` · `--font-mono 'IBM Plex Mono', ui-monospace, monospace` · `--fs-base 15.5px` · `--fs-mono 14.5px` · `--fs-editor 15px` · `--fs-hero 22px` · `--fs-state 18px` · `--fs-zone 18px` · `--fs-label 14.5px` |
| Shapes / spacing | `--r-panel 18px` · `--r-control 10px` · `--r-chip 7px` · `--gap-window 24px` · `--gap-zone 16px` · `--min-column 330px` (narrowest zone column; read by `Splitter` in JS) · `--pad-zone 20px` · `--h-main 46px` · `--h-step 40px` · `--h-ctl 36px` · `--shadow-zone 0 1px 2px rgb(22 25 31 / 0.08)` |
| Motion | `--t-fast 120ms` · `--t-sheet 160ms` |

`:root` also sets `color-scheme: light`, `font: 400 var(--fs-base)/1.5 var(--font-ui)`, `color: var(--ink)`, `background: var(--paper)`, `font-variant-numeric: tabular-nums`, `-webkit-font-smoothing: antialiased`. Light theme only (no dark mode).

## Global rules
- `box-sizing: border-box` everywhere; `html, body, #root { height: 100% }`; `body { margin: 0; background: var(--paper) }`.
- `h1, h2, h3, p { margin: 0 }`; form controls inherit font and color; `button { cursor: pointer }`.
- `code, kbd, pre` use `--font-mono`; `a` uses `--signal`.
- `:focus-visible` → `2px solid var(--signal)`, offset 2px.
- `prefers-reduced-motion: reduce` → all transitions and animations `none !important`.

## Users
All `*.module.css` files reference these tokens; [../catalog/Catalog.md](../catalog/Catalog.md) reads token values at runtime via `getComputedStyle`; [../components/Layout.md](../components/Layout.md) reads `--min-column`.
