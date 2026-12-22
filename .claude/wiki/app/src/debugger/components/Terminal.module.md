# src/debugger/components/Terminal.module.css

Styles for [Terminal.md](Terminal.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.terminal` | on the Panel: `--pad: 0` (the screen scrolls, not the panel body) |
| `.keys` | the keys hint in the header: `min-width: 0`, overflow hidden, `text-overflow: ellipsis` (shortens before the buttons); hidden by `@container (max-width: 620px)` (the Panel's width) |
| `.screen` | `flex: 1`, `min-height: 0`, `overflow: auto`, padding 12px 16px, `13.5px/1.6 --font-mono`, `white-space: pre-wrap`, `overflow-wrap: anywhere`; thin scrollbar, thumb `--term-dim` on a transparent track (`scrollbar-width`, `scrollbar-color`), so it does not stand out on the dark panel |
| `.entry` | 1.6em below each entry |
| `.sign` | `$` in `--term-prompt` |
| `.out` / `.error` / `.dim` | `--term-out` / `--term-error` / `--term-dim`; the hint paragraph (`p.dim`) has 1.6em below |
| `.promptLine` | flex row: `$` + field |
| `.field` | fills the row, grid; `::after` = `attr(data-value) " "`, hidden, in the same cell as the textarea, so it wraps like the textarea and sets its height (works without `field-sizing`) |
| `.input` | textarea in the `.field` cell, `overflow: hidden`, no padding or border, transparent, `--term-ink` text and caret, inherits the font, no resize; `:focus-visible` outline 2px `--term-prompt` (the global `--signal` outline is not visible on the dark background) |
