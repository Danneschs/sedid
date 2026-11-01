# src/debugger/components/CodeEditor.module.css

Styles for [CodeEditor.md](CodeEditor.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.editor` | flex row, `flex: none`, `--r-control` radius, `--sunken` bg, mono `--fs-editor`, line-height 24px; focus ring drawn on the wrapper via `:has(textarea:focus-visible)` (2px `--signal`, offset 2) |
| `.gutter` | column of numbers, padding `10px 0 10px 12px`, min-width 40px, `--graphite`, right-aligned, `user-select: none` |
| `.gutter .error` | red (`--stop`) bg, white text, rounded left, extends 4px right |
| `.area` | textarea: flex 1, transparent, no border, `resize: none`, `white-space: pre` (no wrap); own focus outline removed |
| `.area::placeholder` | `--graphite`, UI font |
| `.area:placeholder-shown` | `pre-wrap` + `overflow: hidden` so a long placeholder doesn't add a horizontal scrollbar |
| `.grow` | `flex: 1 0 auto` — fills the rest of the zone |
