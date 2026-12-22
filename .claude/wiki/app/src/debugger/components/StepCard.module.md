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
| `.empty` | `--graphite`, 14px, italic |
| `.printed` | the printed line: 6px above, 14px |
| `.output` | `inline-block`, top-aligned beside the label (further lines start under the first), `white-space: pre-wrap`, `overflow-wrap: anywhere` |
| `.added`, `.upcoming` | radius 3px, inherited colour |
| `mark.added` | `--signal-soft` bg, 1px `--signal` ring (text an s just put there) |
| `mark.upcoming` | transparent bg, dashed 2px `--stop` underline 3px below (text the next s replaces) |
| `.legend` | flex row, gap 12px, 6px above, `--graphite`, 12px; its `.added` with 0 4px padding and the mark's bg and ring, its `.upcoming` with the dashed underline |
