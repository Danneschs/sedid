# src/shared/components/ui/Button.tsx

Pill button with text and optional icons. Styles: [Button.module.md](Button.module.md). Icons: [Icon.md](Icon.md).

## `Button`
| Props | Behavior |
|---|---|
| `ButtonHTMLAttributes` + `ref?`, `children: string`, `variant?: 'primary' \| 'soft' \| 'ghost'` (default `ghost`), `size?: 'md' \| 'sm'` (default `md`), `icon?: IconName` (before the text), `iconEnd?: IconName` (after it), `shortcut?: string` | `type="button"`; icons 16 px (`md`) or 14 px (`sm`); with `shortcut`: a dim `<small>` hint after the text and `title` "text (shortcut)"; other props go to the `<button>` (a `title` prop wins), `className` is appended |

Used by the debugger's [ControlBar](../../../debugger/components/ControlBar.md) (Spustit, `primary`, `aria-busy` while a run is in progress) [FileTabs](../../../debugger/components/FileTabs.md) (+ Soubor, `ghost` `sm`) [CopyButton](CopyButton.md) and [TryButton](../TryButton.md) (Vyzkoušet v debuggeru, `soft` `sm`, `iconEnd` `step`; in the guide's [Player](../../../guide/components/Player.md) and the puzzle), [PuzzleButton](../PuzzleButton.md) (Do skládačky, `soft` `sm`, `iconEnd` `step`; in the guide's Player and the debugger's Program) and [PuzzleModal](../../../pages/PuzzleModal.md) (import row: Z příkazu sed… and Zrušit `ghost` `sm`, Převést na bloky `soft` `sm` submit).
