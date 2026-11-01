# src/pages/CatalogPage.module.css

Styles only for the catalog page ([CatalogPage.md](CatalogPage.md)); not part of the design system. Tokens: [../theme.md](../theme.md).

| Class | Rules |
|---|---|
| `.page` | `height: 100%`, `overflow-y: auto` (the app frame never scrolls, so the page scrolls itself), column gap 56, padding `40px --gap-window 96px` |
| `.intro` | column gap 8, max 70ch; `h1` 30px/600; `p` `--graphite` |
| `.frame` / `.frameShort` | framed full window: height 860 / 560, radius 22, overflow hidden, 1px `--rule` ring (in the app it fills the window) |
| `.frameSheet` | height 780, padding 24, radius 24, dark translucent bg (imitates the modal backdrop) |
| `.frameSmall` | flex, height 300, radius 18, overflow hidden; child flex 1 |
| `.section` / `.sectionHead` | column gap 20 / column gap 4, max 70ch, `h2` 22px/600, `p` `--graphite` |
| `.row` / `.rowLabel` / `.rowBody` | row gap 16 / 96px label `--fs-label` 500 `--graphite` / wrapping row gap 10 |
| `.swatches` / `.swatch` / `.hex` | grid `auto-fill minmax(180px,1fr)` gap 12 / white card, 64px color bar, caption 13.5px / mono 12.5px |
| `.groupRow` / `.groupChip` | wrapping row gap 8 / padding 8 12, radius 12, white mono 13px |
| `.typeScale` + `.tHero` `.tZone` `.tLabel` `.tState` `.tMono` | white card; samples using `--fs-hero`, `--fs-zone`, `--fs-label`, `--fs-state`, `--fs-mono` |
| `.zones` | grid `1fr 1fr 48px`, gap `--gap-zone`, height 200; first section full height |
| `.stack` / `.card` | column gap 12 / padding `--pad-zone`, `--r-panel`, white |
| `.grid2` / `.grid3` | 2 equal columns / `auto-fill minmax(300px,1fr)` gap 20 |
| `@media (max-width: 900px)` | `.grid2`, `.zones` single column; `.row` stacks vertically |
