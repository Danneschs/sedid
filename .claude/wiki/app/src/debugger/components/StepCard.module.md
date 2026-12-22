# src/debugger/components/StepCard.module.css

Styles for [StepCard.md](StepCard.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.where` | `--graphite`, 12.5px, 6px below |
| `.spaces` | grid of two equal columns, gap 10px, 14px above |
| `.box` | `min-width: 0`, `max-height: 40vh`, `overflow: auto`, padding 8px 12px 10px, border `--rule`, radius 12px |
| `.changed` | border and inset ring `--signal` |
| `.label` | `h3`: flex row (name left, tag right), `--graphite`, 12.5px / 500, 4px below |
| `.text` | `pre`: 14px / 1.5, `white-space: pre-wrap`, `overflow-wrap: anywhere` |
| `.readLine` | the read line: margin `-2px 0 6px`, `--graphite`, 12.5px; its `code` `--ink`, 13px |
| `.empty` | `--graphite`, 14px, italic |
| `.printed` | the printed line: 6px above, 14px |
| `.output` | `inline-block`, top-aligned beside the label (further lines start under the first), `white-space: pre-wrap`, `overflow-wrap: anywhere` |
