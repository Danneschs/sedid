# src/components/Toolbar.tsx

Top bar pieces. Styles: [Toolbar.module.md](Toolbar.module.md).

| Export | Props | Behavior |
|---|---|---|
| `Brand` | — | `<h1>`: the word `sed` in mono on accent, rotated −3°, followed by `cs.brand` ("debugger") |
| `ActionBar` | `children`, `end?` | 72 px bar: `Brand`, controls, `end` (global icons) pushed right |
| `OptionsRow` | `collapsed?`, `onToggle?`, `summary: string`, `children` | collapsible options row; toggle button (chevron + "Přepínače", `aria-expanded`); collapsed shows `summary` or `cs.options.none` ("Žádné zapnuté"), expanded shows children |

Used by [../debugger/TopBar.md](../debugger/TopBar.md).
