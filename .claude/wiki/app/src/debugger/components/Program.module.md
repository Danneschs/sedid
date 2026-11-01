# src/debugger/components/Program.module.css

Styles for [Program.md](Program.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.program` | `<ol>` no list style, padding 6, `--r-control`, `--sunken` |
| `.line` | row gap 4, min-height 34, padding-right 10, `--r-control`, `--fs-mono`; `[aria-current='step']` → `--marker` bg |
| `.bp` | 30×30 transparent button; `::after` 12px circle (inset 9) with 2px `--rule-strong` border; hover border `--stop`; `[aria-pressed='true']` filled `--stop` |
