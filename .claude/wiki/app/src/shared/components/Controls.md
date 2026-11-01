# src/shared/components/Controls.tsx

Buttons, toggles, selects, tabs and small labels. Styles: [Controls.module.md](Controls.module.md). Icons: [Icon.md](Icon.md).

- `withShortcut(label, shortcut?)` (private) → `"Krok (F10)"` or `label`.

## Components
| Export | Props | Behavior |
|---|---|---|
| `Button` | `ButtonHTMLAttributes` + `variant?: 'primary'\|'marker'\|'ghost'\|'danger'` (default ghost), `size?: 'main'\|'step'\|'ctl'` (default ctl), `icon?: IconName`, `shortcut?`, `children: string` | `type="button"`; `title` = label + shortcut only when `shortcut` given; icon 20 px for `main`, else 18. Rules: `primary` = the single main action, `marker` = only "Krok" |
| `IconButton` | `ButtonHTMLAttributes` + `icon`, `label`, `shortcut?`, `size?: 'step'\|'ctl'`, `variant?: 'ghost'\|'round'` | icon-only (18 px); `aria-label = label`, `title` with shortcut. For rarer actions |
| `ButtonGroup` | `label`, `children` | `role="group"` white pill containing transparent buttons |
| `TogglePill` | `label`, `hint?`, `checked`, `onChange?(checked)` | real checkbox restyled as pill; `title = hint`; no `onChange` → `readOnly` (demo) |
| `Select<T>` | `ChoiceProps<T>` | native `<select>` styled as pill with chevron icon; `aria-label`/`title` = label |
| `Tabs<T>` | `ChoiceProps<T>` | `role="group"` of buttons with `aria-pressed` (not a full tablist pattern — no tabpanels/arrow keys by design); active = dark pill |
| `Chip` | `kind?: ChipKind` (default `neutral`), children | small label; colors match state boxes |
| `CodeChip` | children | `<code>` on yellow marker (hero, hints) |
| `ContextPill` | `dark?`, children | context pill above the hero sentence; first one is dark |

## Types
- `Choice<T extends string> = { value: T; label: string }` — option for Select/Tabs/ChoicePills.
- `ChoiceProps<T> = { label; options: Choice<T>[]; value: T; onChange?: (value: T) => void }`.
- `ChipKind = 'pattern' | 'hold' | 'output' | 'skipped' | 'changed' | 'neutral'` (Timeline `StepTag`s are a subset).

Used by the debugger ([../../debugger/TopBar.md](../../debugger/TopBar.md), zones, [../../debugger/components/Message.md](../../debugger/components/Message.md), [../../debugger/components/Hero.md](../../debugger/components/Hero.md), [../../debugger/components/Timeline.md](../../debugger/components/Timeline.md)), the puzzle ([../../puzzle/Pieces.md](../../puzzle/Pieces.md), [../../puzzle/Field.md](../../puzzle/Field.md) types), [Sheet.md](Sheet.md) and the navbar ([../../Grid.md](../../Grid.md)).
