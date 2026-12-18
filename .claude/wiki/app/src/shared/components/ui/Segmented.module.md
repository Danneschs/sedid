# src/shared/components/ui/Segmented.module.css

Styles for [Segmented.md](Segmented.md). Tokens: [../../../theme.md](../../../theme.md).

| Class | Rules |
|---|---|
| `.group` | inline-flex, gap 2px, height `--h-ctl`, padding 3px, pill radius, `--surface` background, `--shadow-zone` (looks like the round navbar `IconButton`s) |
| `.option` | min-width 34px, padding 0 8px, no border, pill radius, transparent, `--graphite`, font-size 0.8em weight 500; background and color transition `--t-fast` |
| `.option:hover:not(.on)` | `--sunken` background, `--ink` text |
| `.on` | `--signal` background, `--surface` text |
