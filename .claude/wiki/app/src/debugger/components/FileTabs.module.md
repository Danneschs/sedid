# src/debugger/components/FileTabs.module.css

Styles for [FileTabs.md](FileTabs.md). Tokens: [../../../theme.md](../../../theme.md).

| Class | Rules |
|---|---|
| `.files` | on the Panel: `--pad: 0` |
| `.tabs` | flex row, gap 2px, height 42px, padding 0 8px, bottom border `--rule` |
| `.tab`, `.add` | inline-flex, gap 4px, padding 5px 12px, no border, radius `--r-control`, transparent, `--graphite`, no wrap; `.tab` `500 13px --font-mono`, `.add` 13px; hover and `.on` (selected tab): `--ink` on `--sunken` |
| `.meta` | pushed right, `--graphite`, 12.5px |
| `.editor` | `--lh: 24px`, `--top: 10px` (shared by text, numbers and band so they align); `flex: 1`, `min-height: 0`, flex row, overflow hidden, `13.5px/var(--lh) --font-mono` |
| `.gutter` | width 44px, padding `var(--top) 10px 0 0`, `--rule-strong`, 12px, right-aligned, not selectable; `.nowNo` = `--signal` |
| `.area` | `position: relative`, `flex: 1`, overflow hidden |
| `.under` | absolute, fills the area, no pointer events |
| `.band` | absolute; top `calc(var(--top) + var(--line) * var(--lh))` (`--line` = highlighted line − 1, set inline); height `--lh`; radius 6px; `--signal-soft` |
| `.text` | textarea filling the area, padding `var(--top) 12px 12px 4px`, transparent, `--ink`, `white-space: pre`, `tab-size: 8`, no resize; `:focus-visible` outline offset −2px (the area clips outside) |
