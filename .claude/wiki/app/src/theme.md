# src/theme.css

Global stylesheet: design tokens, fonts, reset. Imported once by [main.md](main.md). Comment rule: every color has exactly one role.

## Font imports
`@fontsource/lexend` 400/500/600, `@fontsource/ibm-plex-mono` 400/500.

## Tokens (`:root`)

| Group | Token = value — role |
|---|---|
| Neutral surfaces (cool blue-grey "notebook") | `--paper #d9dfe7` page bg · `--surface #ffffff` cards, modals, round buttons · `--sunken #edf0f4` hover backgrounds, keys · `--ink #16191f` text · `--graphite #525c68` secondary text, icons · `--rule #d3d9e1` fine dividers · `--rule-strong #aab4c1` disabled buttons · `--veil rgb(22 25 31 / 0.4)` dimmed, blurred layer under a modal |
| Single accent ("school ink") | `--signal #1d4ea0` brand, active tab, focus, links · `--signal-soft #e3ebf8` current line and step · `--stop #c8432c` breakpoint (the only exception to the single accent) |
| Guide (colors of the approved mockup) | `--out-bg #f1f8f3` / `--out-ink #1f5c36` sed's output (player, reference examples) · `--diff-removed #fde7a6` amber, text a step removed · `--diff-added #c9f0d3` green, text a step added · `--remember-bg #fff8e6` pale amber "Co si zapamatovat" box |
| Terminal (dark) | `--term-bg var(--ink)` background · `--term-ink #e6e9ee` typed text · `--term-dim #8b95a3` hints, step info · `--term-prompt #7fa6e8` "$" and focus · `--term-out #b8f0c6` sed's output · `--term-error #ff9b8a` sed's error messages · `--term-rule #2a2f38` dividers |
| Puzzle block colors (one per `Group`) | `--g-edit #b4531f` · `--g-print #1f6f8b` · `--g-hold #6b46a8` · `--g-flow #2f7a3e` · `--g-jump #b0303f` · `--g-file #7a5a2e` · `--g-struct #4f5b68` — read as `--g-<group>` by `SedBlocks.theme()` ([puzzle/SedBlocks.md](puzzle/SedBlocks.md)) |
| Typography | `--font-ui 'Lexend', system-ui, sans-serif` · `--font-mono 'IBM Plex Mono', ui-monospace, monospace` · `--fs-base 15.5px` |
| Shapes / spacing | `--r-panel 18px` · `--r-control 10px` · `--r-chip 7px` · `--gap-window 24px` · `--h-ctl 36px` · `--shadow-zone 0 1px 2px rgb(22 25 31 / 0.08)` |
| Motion | `--t-fast 120ms` · `--t-sheet 160ms` |

`:root` also sets `color-scheme: light`, `font: 400 var(--fs-base)/1.5 var(--font-ui)`, `color: var(--ink)`, `background: var(--paper)`, `font-variant-numeric: tabular-nums`, `-webkit-font-smoothing: antialiased`. Light theme only (no dark mode).

## Global rules
- `box-sizing: border-box` everywhere; `html, body, #root { height: 100% }`; `body { margin: 0; background: var(--paper) }`.
- `h1, h2, h3, p { margin: 0 }`; form controls inherit font and color; `button { cursor: pointer }`.
- `code, kbd, pre` use `--font-mono`; `a` uses `--signal`.
- `:focus-visible` → `2px solid var(--signal)`, offset 2px.
- `prefers-reduced-motion: reduce` → all transitions and animations `none !important`.

## Users
All `*.module.css` files reference these tokens. Only tokens used by some stylesheet are defined.
