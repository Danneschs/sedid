# src/shared/components/ui/IconButton.tsx

Icon-only button. Styles: [IconButton.module.md](IconButton.module.md). Icons: [Icon.md](Icon.md).

- `withShortcut(label, shortcut?)` (private) → `"Zavřít (Esc)"` or `label`.

## `IconButton`
| Props | Behavior |
|---|---|
| `ButtonHTMLAttributes` + `icon: IconName`, `label: string`, `shortcut?: string`, `variant?: 'ghost' \| 'round'` (default `ghost`) | `type="button"`, 18 px icon; `aria-label = label`, `title` = label with shortcut; other props go to the `<button>`, `className` is appended. `ghost` = transparent, `round` = white circle with shadow |

Used by [Sheet.md](Sheet.md) (`SheetCard` close, `ghost`, shortcut `Esc`) and the navbar ([../../../Grid.md](../../../Grid.md): share and about, `round`).
