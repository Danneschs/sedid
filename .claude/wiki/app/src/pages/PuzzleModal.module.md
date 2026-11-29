# src/pages/PuzzleModal.module.css

Styles for [PuzzleModal.md](PuzzleModal.md). Tokens: [../theme.md](../theme.md).

| Class | Rules |
|---|---|
| `.canvas` | `position: relative`, `flex: 1`, `min-height: 0` (takes the card body height left over by the result), 1px `--rule` border, `--r-panel` |
| `.hint` | absolute overlay (`inset: 0`), grid centered, padding `0 24px`, `--graphite`, centered text, `pointer-events: none` (drops reach the workspace) |
| `.result` | column gap 6; `h3` 13px/500 `--graphite`; `pre` no margin, padding 10×14, horizontal scroll, `--r-control`, `--sunken` bg, 15px, `white-space: pre` |
