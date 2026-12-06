# src/debugger/components/Steps.module.css

Styles for [Steps.md](Steps.md). Tokens: [../../../theme.md](../../../theme.md).

| Class | Rules |
|---|---|
| `.cycle` | 2px between cycles |
| `.head` | full-width text button, flex row, gap 6px, padding 4px 8px, radius 6px, transparent, `--graphite`, 12.5px / 500; hover `--ink` on `--sunken` |
| `.arrow` / `.open` | `▸` with a `--t-fast` transform transition; `.open` rotates it 90° |
| `.list` | no bullets or padding, 4px below |
| `.step` | full-width button, flex row, gap 8px, padding 3px 8px, radius 6px, transparent, 13px; hover `--sunken`; its `code` 12.5px |
| `.now` | `--signal-soft` bg (also on hover) |
| `.skipped` | `--graphite` text (dimmed but readable, 6.8:1; `--rule-strong` would be 2.1:1) |
| `.n` | step number: 22px wide, `--rule-strong`, 11.5px, right-aligned |
| `.tags` | flex row, gap 4px, pushed right |
