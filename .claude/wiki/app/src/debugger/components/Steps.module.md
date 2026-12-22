# src/debugger/components/Steps.module.css

Styles for [Steps.md](Steps.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.cycle` | 2px between cycles |
| `.head` | full-width text button, flex row, gap 6px, padding 4px 8px, radius 6px, transparent, `--graphite`, 12.5px / 500; hover `--ink` on `--sunken` |
| `.arrow` / `.open` | `▸` with a `--t-fast` transform transition; `.open` rotates it 90° |
| `.list` | no bullets or padding, 4px below |
| `.step` | full-width button, flex row, gap 8px, padding 3px 8px, radius `0 6px 6px 0`, inset 3px left stripe in `--sec` (transparent without), transparent, 13px; hover `--sunken`; its `code` 12.5px |
| `.more` | line for steps left out of the window: padding 3px 8px, `--graphite`, 12px |
| `.now` | `--signal-soft` bg (also on hover) |
| `.skipped` | `--graphite` text (dimmed but readable, 6.8:1; `--rule-strong` would be 2.1:1) |
| `.n` | step number: at least 22px wide (`min-width`, so 4–5 digit numbers of long runs widen it instead of overlapping the label), `--rule-strong`, 11.5px, right-aligned |
| `.tags` | flex row, gap 4px, pushed right |
| `.sec1`–`.sec4` | `--sec` = `--sec-1`…`--sec-4` ([theme](../../theme.md)) |
