# src/debugger/components/FileTabs.module.css

Styles for [FileTabs.md](FileTabs.md). Tokens: [../../../theme.md](../../../theme.md).

| Class | Rules |
|---|---|
| `.files` | on the Panel: `--pad: 0` |
| `.tabs` | flex row that wraps (many tabs take more rows; a scrolling row would clip the rename error under a tab), centered, gap 2px, `min-height: 42px`, padding 6px 8px, bottom border `--rule` |
| `.tab` | wrapper of the name button and ×: `position: relative` (anchors `.error`), inline-flex, radius `--r-control`, `--graphite`; hover and `.on` (selected tab): `--ink` on `--sunken` |
| `.name` | the tab button: padding `5px 4px 5px 12px`, no border, inherited radius and color, transparent, `500 13px --font-mono`, no wrap |
| `.remove` | × button: inline-flex, padding 3px, 6px right margin, no border, radius 6px, transparent, `--graphite`; hover `--ink` on `--rule` |
| `.rename` | rename field: margin `0 4px 0 6px`, padding 2px 6px, 1px `--signal` border, radius 6px, `--ink` on `--surface`, `500 13px --font-mono`; no focus outline (the field exists only while focused; the border marks it) |
| `.error` | refusal under the tab: absolute, `top: calc(100% + 6px)`, left 0, `z-index: 1`, padding 4px 10px, radius `--r-chip`, `--surface` with a soft shadow, `--ink` (not `--stop`, reserved for breakpoints), 12.5px, no wrap |
| `.add` | "+ Soubor": inline-flex, gap 4px, padding 5px 12px, no border, radius `--r-control`, transparent, `--graphite`, 13px, no wrap; hover `--ink` on `--sunken` |
| `.meta` | pushed right, `--graphite`, 12.5px |
| `.editor` | `--lh: 24px`, `--top: 10px` (shared by text, numbers and band so they align); `flex: 1`, `min-height: 0`, flex row, overflow hidden, `13.5px/var(--lh) --font-mono` |
| `.gutter` | width 44px, padding `var(--top) 10px 0 0`, `--rule-strong`, 12px, right-aligned, not selectable; `.nowNo` = `--signal` |
| `.area` | `position: relative`, `flex: 1`, overflow hidden |
| `.under` | absolute, fills the area, no pointer events |
| `.band` | absolute; top `calc(var(--top) + var(--line) * var(--lh))` (`--line` = highlighted line − 1, set inline); height `--lh`; radius 6px; `--signal-soft` |
| `.text` | textarea filling the area, padding `var(--top) 12px 12px 4px`, transparent, `--ink`, `white-space: pre`, `tab-size: 8`, no resize; `:focus-visible` outline offset −2px (the area clips outside) |
| `.none` | "no files" message: `margin: auto` (centered in the panel), `--graphite` |
