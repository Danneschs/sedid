# src/components/Controls.module.css

Styles for [Controls.md](Controls.md). Tokens: [../styles/theme.md](../styles/theme.md).

## Buttons
| Class | Rules |
|---|---|
| `.button` | inline-flex pill (radius 999px), gap 8, padding `0 16px`, weight 500, nowrap, transparent, bg transition `--t-fast`; `:disabled` → `--rule-strong` text, default cursor |
| `.main` / `.step` / `.ctl` | heights `--h-main` (46, padding 0 22, 16px font) / `--h-step` (40) / `--h-ctl` (36, padding 0 14) |
| `.primary` | `--signal` bg, white, bottom shadow `--signal-hover`; hover darker; active moves down 1px |
| `.marker` | `--marker` bg, `--ink` text; hover `--marker-hover` |
| `.primary:disabled, .marker:disabled` | `--sunken` bg, no shadow (disabled colored button must not look like the main action) |
| `.ghost` | `--ink` text, hover `--sunken`, icon `--graphite` |
| `.danger` | `--stop` text, hover `--stop-soft` |
| `.iconOnly` | padding 0, `aspect-ratio: 1` |
| `.round` | white surface, `--graphite`, `--shadow-zone`; hover `--ink` on `--sunken` |
| `.group` | white pill container, gap 2, padding 4, `--shadow-zone` |

## Toggle, select, tabs
- `.toggle`: 32px white pill label; checkbox restyled as 9px circle (`--rule-strong` ring; checked = filled `--marker`); focus ring on the whole pill via `:has(input:focus-visible)`; checked pill = `--signal` bg, white text.
- `.selectWrap` + `.select`: `appearance: none` 32px white pill, padding-right 32 for the absolutely-positioned chevron (`pointer-events: none`).
- `.tabs`: sunken pill group, padding 3, `overflow-x: auto` with hidden scrollbar (tabs scroll instead of overflowing the zone). `.tab`: 30px, `--graphite`, 14px/500; `[aria-pressed='true']` → `--ink` bg, white.

## Labels
- `.chip`: 22px, radius `--r-chip`, 12.5px/500. Variants `.chip_neutral` (sunken/graphite), `.chip_pattern` (pattern-soft/pattern), `.chip_hold` (hold-soft/hold), `.chip_output` (signal-soft/signal), `.chip_skipped` (transparent, 1px `--rule` inset ring), `.chip_changed` (marker/ink).
- `.codeChip`: inline code on `--marker`, 0.9em, weight 500.
- `.context`: 28px sunken pill, `--graphite`, 14px/500; `.contextDark` → `--ink` bg, white.
