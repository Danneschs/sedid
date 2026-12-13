# src/guide/components/GuideMenu.module.css

Styles for [GuideMenu.md](GuideMenu.md). Tokens: [../../theme.md](../../theme.md).

| Class | Rules |
|---|---|
| `.menu` | wrapper: scrolls, `--surface`, right border `--rule`, 13.5px |
| `.toggle` | the toggle button: hidden on wide windows |
| `.list` | column, padding 18×12; `h3` group headings (11.5px uppercase `--graphite`) |
| `.item` | row, gap 8, radius 8, `--ink`, no underline; hover `--sunken`; `i` = number circle 20px `--sunken` |
| `.open` | list shown on narrow windows |
| `.on` | current: `--signal-soft` background, `--signal` text, number circle `--signal` with `--surface` text |

- Up to 900px: toggle shown, bottom border instead of right, `.list` hidden unless `.open`.
- Above 900px: toggle hidden, list always shown (no browser-specific pseudo-element).
