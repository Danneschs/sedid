# src/debugger/components/ControlBar.module.css

Styles for [ControlBar.md](ControlBar.md). Tokens: [../../../theme.md](../../../theme.md).

| Class | Rules |
|---|---|
| `.bar` | `flex: none`; flex row that wraps, gap 8px 14px, min height 54px, padding `8px var(--gap-window)`, `--surface` bg, bottom border `--rule` |
| `.run` | pill: height `--h-ctl`, padding 0 16px 0 12px, gap 8px, `--signal` bg, `--surface` text, 500; hover darkens (`color-mix` of `--signal` 85 % with `--ink`) |
| `.key` | 12px, 400, opacity 0.75 |
| `.sep` | 1 × 24px line in `--rule` |
| `.group` | flex row, gap 2px |
| `.speed` | pill select: height 30px, `--sunken` bg, `--graphite`, 13px; disabled `--rule-strong` |
| `.progress` | `flex: 1 1 220px`, min width 180px, flex row, gap 12px |
| `.slider` | `flex: 1`, `accent-color: var(--signal)` |
| `.count` | `--graphite`, 13px, no wrap |
