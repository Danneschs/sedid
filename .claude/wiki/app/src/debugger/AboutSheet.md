# src/debugger/AboutSheet.tsx

"O programu" modal: what the tool is for and keyboard shortcuts.

- `shortcuts: [key, label][]` (module constant):

| Key | Label |
|---|---|
| Ctrl+Enter | Spustit |
| F10 | Krok |
| Shift+F10 | Krok zpět |
| F5 | Běž na breakpoint |
| F9 | Breakpoint na aktuálním řádku programu |
| Esc | Zavřít okno |
| Delete | Smazat vybraný dílek ve skládačce |

- `AboutSheet({ state, actions }: ViewProps)`: `Sheet open={aboutOpen} size="small"` → `SheetCard` (title `cs.about.title`, close → `closeAbout`) containing the `cs.about.text` paragraphs, an `h3` "Klávesové zkratky" and `ShortcutList`.

Components: [../components/Sheet.md](../components/Sheet.md), [../components/List.md](../components/List.md). Actual key handling: [shortcuts.md](shortcuts.md).
