# src/debugger/components/Panel.module.css

Styles for [Panel.md](Panel.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.panel` | flex 1 column, `min-height/min-width: 0`, `overflow: hidden` (content must not spill into neighbor zones), `--r-panel`, `--surface`, `--shadow-zone` |
| `.collapsed` | `flex: none`; chevron rotated −90° |
| `.head` | wrapping row (tabs drop to 2nd line in narrow zones), gap `8px 12px`, min-height 56, padding `10px 14px 10px 12px` |
| `.draggable` | `cursor: grab` / `grabbing` while active |
| `.grip` | drag handle, `--rule-strong`, `margin-left: auto` (0 after `.extras`), opacity 0 → 1 on header hover |
| `.head h2` | `--fs-zone` (18), weight 600 |
| `.toggle` | 36px transparent pill button; hover `--sunken`; chevron `--graphite` with transform transition |
| `.extras` | row gap 8, `margin-left: auto`, max-width 100% |
| `.body` | flex 1 column, `overflow: auto` (zones scroll), padding `4px --pad-zone --pad-zone` (4px top leaves room for the editor focus ring) |
| `.rail` | 48px wide vertical button, padding 14 0, white, `--r-panel`, `--shadow-zone`, `--fs-zone` 600; hover sunken; chevron rotated −90°; title `writing-mode: vertical-rl` |
