# src/components/Toolbar.tsx

Top bar pieces. Styles: [Toolbar.module.md](Toolbar.module.md).

| Export | Props | Behavior |
|---|---|---|
| `ActionBar` | `children`, `end?` | 72 px bar: controls, optional `end` pushed right (the brand lives in [Nav.md](Nav.md)) |
| `OptionsRow` | `collapsed?`, `onToggle?`, `summary: string`, `children` | collapsible options row; toggle button (chevron + "Přepínače", `aria-expanded`); collapsed shows `summary` or `cs.options.none` ("Žádné zapnuté"), expanded shows children |

Used by [../debugger/TopBar.md](../debugger/TopBar.md).
