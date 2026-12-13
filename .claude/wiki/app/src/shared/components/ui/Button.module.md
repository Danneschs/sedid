# src/shared/components/ui/Button.module.css

Styles for [Button.md](Button.md). Tokens: [../../../theme.md](../../../theme.md).

| Class | Rules |
|---|---|
| `.button` | inline-flex, centered vertically, gap 6px, padding `0 var(--pad)` (`--pad` 14px), no border, radius 999px, 500, no wrap, bg and box-shadow transition `--t-fast`; `:disabled` default cursor; `[aria-busy="true"]` progress cursor |
| `.lead` / `.trail` | left / right padding `--pad` − 4px (an icon at that edge) |
| `.md` | `--pad` 16px, gap 8px, height `--h-ctl` |
| `.sm` | `--pad` 12px, gap 4px, height 30px, 13px |
| `.primary` | `--signal` bg, `--surface` text; hover darkens (`color-mix` of `--signal` 85 % with `--ink`); `:disabled` `--graphite` bg |
| `.soft` | `--signal-soft` bg, `--signal` text; hover 1px inset `--signal` ring |
| `.ghost` | transparent, `--graphite`; hover `--ink` on `--sunken` |
| `.soft:disabled`, `.ghost:disabled` | `--rule-strong` text |
| `.key` | shortcut hint: 12px, 400, opacity 0.75 |
