# src/theme.css

Global stylesheet: design tokens, fonts, reset. Imported once by [main.md](main.md). Comment rule: every color has exactly one role.

## Font imports
`@fontsource/lexend` 400/500/600, `@fontsource/ibm-plex-mono` 400/500.

## Color schemes
`:root` holds the dark colors (used when `data-theme` is missing or `"dark"`). `:root[data-theme="light"]` overrides the color tokens with the light ("notebook") palette; the attribute is set by [index.html](../index.md) (saved choice, else the system's, before the first paint) and [shared/colorScheme](shared/colorScheme.md). Tokens not overridden are the same in both schemes.

## Tokens (`:root`, dark)

| Group | Token = value — role |
|---|---|
| Neutral surfaces (dark blue-grey) | `--paper #0f1217` page bg · `--surface #1a1e25` cards, modals, round buttons · `--sunken #242a33` hover backgrounds, keys · `--ink #e4e8ee` text · `--graphite #9ba5b3` secondary text, icons · `--rule #2d343e` fine dividers · `--rule-strong #4b5462` disabled buttons · `--veil rgb(0 0 0 / 0.55)` dimmed, blurred layer under a modal |
| Single accent ("school ink", lighter on dark) | `--signal #7fa6e8` brand, active tab, focus, links · `--signal-soft #1f2d45` current line and step · `--stop #ef7a64` breakpoint (the only exception to the single accent) |
| Guide | `--out-bg #14241a` / `--out-ink #9bd9ae` sed's output (player, reference examples) · `--diff-removed #5c4614` amber, text a step removed · `--diff-added #1f4a2d` green, text a step added · `--remember-bg #2a2416` dark amber "Co si zapamatovat" box |
| Guide player glass | `--glass-from rgb(26 30 37 / 0.62)` → `--glass-to rgb(26 30 37 / 0.38)` veil gradient · `--glass-edge rgb(255 255 255 / 0.12)` top highlight · `--glass-disc rgb(36 42 51 / 0.6)` play disc · `--glass-rim rgb(255 255 255 / 0.14)` its rim ([Player.module](guide/components/Player.module.md)) |
| Terminal (dark in both schemes) | `--term-bg #0a0c10` background · `--term-ink #e6e9ee` typed text · `--term-dim #8b95a3` hints, step info · `--term-prompt #7fa6e8` "$" and focus · `--term-out #b8f0c6` sed's output · `--term-error #ff9b8a` sed's error messages · `--term-rule #2a2f38` dividers · `--term-edge #343b47` outline of a dark panel (light scheme: `transparent`, the dark panel stands out on the light page by itself) |
| Puzzle block colors (one per `Group`, same in both schemes, white text) | `--g-edit #b4531f` · `--g-print #1f6f8b` · `--g-hold #6b46a8` · `--g-flow #2f7a3e` · `--g-jump #b0303f` · `--g-file #7a5a2e` · `--g-struct #4f5b68` — read as `--g-<group>` by `SedBlocks.theme()` ([puzzle/SedBlocks.md](puzzle/SedBlocks.md)) |
| Program section colours (dark / light) | `--sec-1 #4fc1b0 / #0f8577` · `--sec-2 #e0a84a / #a86b00` · `--sec-3 #b38df0 / #7048c0` · `--sec-4 #7cc96f / #3c8a2e` — sections between labels in [Program](debugger/components/Program.md) and [Steps](debugger/components/Steps.md), repeating after 4; apart from `--signal` and `--stop` |
| Typography | `--font-ui 'Lexend', system-ui, sans-serif` · `--font-mono 'IBM Plex Mono', ui-monospace, monospace` · `--fs-base 15.5px` |
| Shapes / spacing | `--r-panel 18px` · `--r-control 10px` · `--r-chip 7px` · `--gap-window 24px` · `--h-ctl 36px` · `--shadow-zone 0 1px 2px rgb(0 0 0 / 0.3)` |
| Motion | `--t-fast 120ms` · `--t-sheet 200ms` (modal open and close) |

`:root` also sets `color-scheme: dark`, `font: 400 var(--fs-base)/1.5 var(--font-ui)`, `color: var(--ink)`, `background: var(--paper)`, `font-variant-numeric: tabular-nums`, `-webkit-font-smoothing: antialiased`.

## Light overrides (`:root[data-theme="light"]`)

| Token | Value |
|---|---|
| neutral | `--paper #d9dfe7` · `--surface #ffffff` · `--sunken #edf0f4` · `--ink #16191f` · `--graphite #525c68` · `--rule #d3d9e1` · `--rule-strong #aab4c1` · `--veil rgb(22 25 31 / 0.4)` |
| accent | `--signal #1d4ea0` · `--signal-soft #e3ebf8` · `--stop #c8432c` |
| guide (colors of the approved mockup) | `--out-bg #f1f8f3` · `--out-ink #1f5c36` · `--diff-removed #fde7a6` · `--diff-added #c9f0d3` · `--remember-bg #fff8e6` |
| glass (white) | `--glass-from rgb(255 255 255 / 0.62)` · `--glass-to … / 0.38` · `--glass-edge … / 0.9` · `--glass-disc … / 0.55` · `--glass-rim … / 0.7` |
| other | `--term-bg #16191f` · `--term-edge transparent` · `--shadow-zone 0 1px 2px rgb(22 25 31 / 0.08)` · `color-scheme: light` |

## Global rules
- `box-sizing: border-box` everywhere; `html, body, #root { height: 100% }`; `body { margin: 0; background: var(--paper) }`.
- `h1, h2, h3, p { margin: 0 }`; form controls inherit font and color; `button { cursor: pointer }`.
- `code, kbd, pre` use `--font-mono`; `a` uses `--signal`.
- `:focus-visible` → `2px solid var(--signal)`, offset 2px.
- Page transitions ([shared/viewTransition](shared/viewTransition.md)) by `<html data-transition>`: for `"scheme"` the root's `::view-transition-old/new` get `animation: none`, `mix-blend-mode: normal` (the color scheme switch reveals the new page by a script animation, [shared/colorScheme](shared/colorScheme.md), not the default cross-fade); for `"lang"` the default cross-fade lasts `400ms`; for `"page"` (a section change; the navbar and `.page` are named elements, [Grid.module](Grid.module.md)) `::view-transition-old(page)` runs `page-out` (`100ms ease-in`, to opacity 0 and `translateY(-6px)`) and `::view-transition-new(page)` runs `page-in` (`200ms ease-out`, delay `100ms`, from opacity 0 and `translateY(10px)`): the new page starts only once the old one is gone, so the texts of both pages never show over each other.
- `prefers-reduced-motion: reduce` → all transitions and animations `none !important`.

## Users
All `*.module.css` files reference these tokens. Only tokens used by some stylesheet are defined.
