# src/guide/components/GuideMenu.module.css

Styles for [GuideMenu.md](GuideMenu.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.menu` | `<details>`: scrolls, `--surface`, right border `--rule`, 13.5px |
| `.toggle` | the `<summary>`: hidden on wide windows |
| `.list` | column, padding 18×12; `h3` group headings (11.5px uppercase `--graphite`) |
| `.item` | row, gap 8, radius 8, `--ink`, no underline; hover `--sunken`; `i` = number circle 20px `--sunken` |
| `.on` | current: `--signal-soft` background, `--signal` text, number circle `--signal` with white text |

- Up to 900px: summary shown, bottom border instead of right, `.list` hidden unless `[open]`.
- Above 900px: `::details-content { content-visibility: visible }` so the list is always shown.
