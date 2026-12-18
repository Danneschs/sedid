# src/pages/AboutModal.tsx

"O programu" modal, opened by the navbar info icon (open state in `Grid`, [../Grid.md](../Grid.md)): what the app is for and the keyboard shortcuts.

- `shortcuts: [key, label][]`, built in the component from `useTexts()` ([../shared/lang.md](../shared/lang.md), [../cs.md](../cs.md)); labels below in Czech:

| Key | Label |
|---|---|
| Ctrl+Enter | Spustit |
| F10 | Krok |
| Shift+F10 | Krok zpět |
| F5 | Běž na breakpoint |
| F9 | `cs.about.toggleBreakpoint` |
| Esc | `cs.about.closeWindow` |
| Delete | `cs.about.deletePiece` |

- `export default function AboutModal({ open, onClose })`: small `Sheet` → `SheetCard` (title `cs.about.title`, close → `onClose`) containing the `cs.about.text` paragraphs, `h3` `cs.about.shortcuts` and `ShortcutList` ([../shared/components/ui/ShortcutList.md](../shared/components/ui/ShortcutList.md)).
