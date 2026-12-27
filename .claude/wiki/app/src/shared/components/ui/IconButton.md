# src/shared/components/ui/IconButton.tsx

Icon-only button. Styles: [IconButton.module.md](IconButton.module.md). Icons: [Icon.md](Icon.md).

- `withShortcut(label, shortcut?)` (private) → `"Zavřít (Esc)"` or `label`.

## `IconButton`
| Props | Behavior |
|---|---|
| `ButtonHTMLAttributes` + `ref?`, `icon: IconName`, `label: string`, `shortcut?: string`, `variant?: 'ghost' \| 'round' \| 'filled' \| 'primary'` (default `ghost`), `size?: 'md' \| 'sm'` (default `md`) | `type="button"`, icon 18 px (`md`) or 12 px (`sm`); `aria-label = label`, `title` = label with shortcut; other props go to the `<button>`, `className` is appended. `ghost` = transparent, `round` = white circle with shadow, `filled` = grey circle, `primary` = accent circle |

Used by [Sheet.md](Sheet.md) (`SheetCard` close, `ghost`, shortcut `Esc`), the navbar ([../../../Grid.md](../../../Grid.md): share and about, `round`), the debugger's [ControlBar](../../../debugger/components/ControlBar.md) (stepping and play, `ghost`) [FileTabs](../../../debugger/components/FileTabs.md) (a tab's ×, `ghost` `sm`) and the guide's [Player](../../../guide/components/Player.md) (`filled`, play/pause `primary`).
