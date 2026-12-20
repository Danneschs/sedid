# src/pages/PuzzleModal.module.css

Styles for [PuzzleModal.md](PuzzleModal.md). Tokens: [../theme.md](../theme.md).

| Class | Rules |
|---|---|
| `.canvas` | `flex: 1`, `min-height: 0` (takes the card body height left over by the result), 1px `--rule` border, `--r-panel` |
| `.result` | column gap 6; `h3` 13px/500 `--graphite`, `margin-right: auto` (pushes the buttons right); `pre` no margin, padding 10×14, horizontal scroll, `--r-control`, `--sunken` bg, 15px, `white-space: pre` |
| `.head` | flex row, gap 8px, items centered: title, `-n` and `-E` checkboxes, copy command, copy link and try buttons |
| `.failed` | copy refusal and sed's refusal of the script, 13px, `--stop`; `:empty` → `margin-top: -6px` (the empty live region stays rendered, so a new message is read out; it has no height and this takes back the column gap); `code` inside in `--font-mono` |
| `.note` | the options the last import left out, next to the import button: no margin, 13px, `var(--graphite)` |
| `.link` | the puzzle link shown when copying it failed: `overflow-wrap: anywhere`, `user-select: all` (one click selects it whole) |
| `.import` | the row above the canvas ("Z příkazu sed…", or the opened form): flex, wrap, gap 8px, items centered |
| `.import input` | `flex: 1`, `min-width: 0`, height 30px, padding 0 10px, 1px `--rule-strong` border, `--r-control`, `--surface` bg, `--ink`, 14px `--font-mono` |
| `.import .failed` | the import error on its own line: `flex-basis: 100%`, no margin |
