# src/shared/components/ui/IconButton.module.css

Styles for [IconButton.md](IconButton.md). Tokens: [../../../theme.md](../../../theme.md).

| Class | Rules |
|---|---|
| `.button` | inline-flex centered circle: `aspect-ratio: 1`, padding 0, no border, radius 999px, transparent, bg transition `--t-fast`; `:disabled` → `--rule-strong` text, default cursor |
| `.md` / `.sm` | height `--h-ctl` (36) / 20px |
| `.filled` | `--sunken` bg, `--ink` text, icon `--graphite`; hover `--rule` |
| `.primary` | `--signal` bg, `--surface` icon; hover darkens (`color-mix` of `--signal` 85 % with `--ink`); disabled `--sunken` bg |
| `.ghost` | `--ink` text, hover `--sunken` bg, icon `--graphite`; `.ghost.sm` hovers `--rule` (it sits in rows that already turn `--sunken`) |
| `.round` | `--surface` bg, `--graphite`, `--shadow-zone`; hover `--ink` on `--sunken` |
