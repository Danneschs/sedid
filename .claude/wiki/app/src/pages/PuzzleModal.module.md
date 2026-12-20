# src/pages/PuzzleModal.module.css

Styles for [PuzzleModal.md](PuzzleModal.md). Tokens: [../theme.md](../theme.md).

| Class | Rules |
|---|---|
| `.canvas` | `flex: 1`, `min-height: 0` (takes the card body height left over by the result), 1px `--rule` border, `--r-panel` |
| `.result` | column gap 6; `h3` 13px/500 `--graphite`, `margin-right: auto` (pushes the buttons right); `pre` no margin, padding 10×14, horizontal scroll, `--r-control`, `--sunken` bg, 15px, `white-space: pre` |
| `.head` | flex row, gap 8px, items centered: title, copy button, try button |
| `.failed` | copy refusal and sed's refusal of the script, 13px, `--stop`; `:empty` → `margin-top: -6px` (the empty live region stays rendered, so a new message is read out; it has no height and this takes back the column gap); `code` inside in `--font-mono` |
