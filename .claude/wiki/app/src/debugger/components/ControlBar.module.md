# src/debugger/components/ControlBar.module.css

Styles for [ControlBar.md](ControlBar.md). Tokens: [../../../theme.md](../../../theme.md).

| Class | Rules |
|---|---|
| `.bar` | `flex: none`; flex row that wraps, gap 8px 14px, min height 54px, padding `8px var(--gap-window)`, `--surface` bg, bottom border `--rule` |
| `.run` | pill: height `--h-ctl`, padding 0 16px 0 12px, gap 8px, `--signal` bg, `--surface` text, 500; hover darkens (`color-mix` of `--signal` 85 % with `--ink`); `:disabled` (a run in progress): `--graphite` bg, `cursor: progress` |
| `.key` | 12px, 400, opacity 0.75 |
| `.sep` | 1 × 24px line in `--rule` |
| `.group` | flex row, gap 2px |
| `.speed` | speed range drawn like the step track: width 84px, height 22px, 6px left margin, no native look, pointer cursor (default when disabled); track 4px (radius 2px), `--signal` up to the thumb centre (`calc(7px + (100% - 14px) * var(--fill))`, `--fill` 0–1 set inline) and `--rule-strong` after it, all `--rule-strong` when disabled; thumb shared with `.slider` (below), `margin-top: -5px` to centre it on the 4px track |
| `.progress` | flex row, gap 12px (no longer grows) |
| `.track` | `position: relative`, 200 × 22px |
| `.pieces` | absolute, `inset: 0 7px` (thumb radius, so the ends line up with the thumb centre at the first and last step), flex row, gap 2px |
| `.piece` | `flex-basis: 0`, 4px tall, radius 2px; background = hard-stop gradient `--signal` up to `--fill`, then `--rule-strong`; height transition `--t-fast` |
| `.now` | piece with the thumb: 8px tall, radius 4px |
| `.slider` | the native range over the whole track: `appearance: none`, transparent track (`::-webkit-slider-runnable-track`, `::-moz-range-track`); thumb 14px circle, 2px `--signal` border, `--surface` fill, light shadow (webkit `margin-top: 4px` to centre it); disabled: `--rule-strong` border, no shadow, default cursor |
| `.count` | `--graphite`, 13px, no wrap |
