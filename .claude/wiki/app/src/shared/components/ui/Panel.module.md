# src/shared/components/ui/Panel.module.css

Styles for [Panel.md](Panel.md). Tokens: [../../../theme.md](../../../theme.md).

| Class | Rules |
|---|---|
| `.panel` | `--pad: 0 16px 14px`; flex column, `min-height: 0`, overflow hidden, radius `--r-panel`, `--surface` bg, `--shadow-zone`; `container-type: inline-size` (components query the panel's width with `@container` to hide header parts; the strip query below) |
| `.headless` | `--pad: 14px 16px` (no header, so padding on top too) |
| `.dark` | `--term-bg` bg, `--term-ink` text; `box-shadow` `--shadow-zone` plus an inset 1px `--term-edge` outline (no layout space; in the dark scheme it keeps the panel from blending into the page); redefines `--graphite`, `--ink`, `--sunken`, `--rule-strong` to terminal tokens so shared controls inside (ghost buttons) fit; its header has a bottom border `--term-rule`, its meta `--term-dim` |
| `.head` | flex row, gap 10px, height 42px, padding 0 16px; `h2` `flex: none`, no wrap, 14px / 600 |
| `.meta` | flex row (gap 10px, centred), `min-width: 0`, `overflow: hidden` (shrinks, so the toggle after it is never pushed out of the panel), pushed right (`margin-left: auto`), `--graphite`, 12.5px, no wrap |
| `.body` | `flex: 1`, `min-height: 0`, flex column, padding `var(--pad)`, `overflow: auto` (long content scrolls inside the panel) |
| `.toggle` | collapse toggle: `flex: none`, pushed right (`margin-left: auto`, 0 after `.meta`), -6px right margin; its `svg` turns with a 0.25s transition (only with `prefers-reduced-motion: no-preference`) |
| `.start` / `.end` | side of the toggle: `.start svg` and `.collapsed .end svg` rotated 180° (‹), `.collapsed .start svg` and `.end svg` unrotated (›) |
| `@container (max-width: 80px)` (only a collapsed panel gets this narrow) | `.head` a column (height auto, padding 10px 0), `h2` `writing-mode: vertical-rl`, `.meta` hidden, `.toggle` first (`order: -1`, no margins) |
