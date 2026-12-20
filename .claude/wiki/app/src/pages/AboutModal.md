# src/pages/AboutModal.tsx

"O programu" modal, opened by the navbar info icon (open state in `Grid`, [../Grid.md](../Grid.md)): what the app is for, the keyboard shortcuts and the licence notice the GPL asks an interactive program to show (§5d), with links to the licenses and the source code.

- `LINKS` (module constant): `licenses` `licenses.txt`, `source` `source.tar.gz` (both made by the build's `postbuild`, see [../../../structure.md](../../../structure.md); relative, so they resolve in the app's folder, which under `HashRouter` is always the page URL), `repo` `https://github.com/Danneschs/sed-id`.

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

- `export default function AboutModal({ open, onClose })`: small `Sheet` → `SheetCard` (title `cs.about.title`, close → `onClose`) containing the `cs.about.text` paragraphs, `h3` `cs.about.shortcuts` and `ShortcutList` ([../shared/components/ui/ShortcutList.md](../shared/components/ui/ShortcutList.md)), then `h3` `cs.about.license.title`, a `<p>` `cs.about.license.text` and a `<p>` with three links separated by " · ": `license.licenses` → `LINKS.licenses`, `license.source` → `LINKS.source` (`download`), `license.repo` → `LINKS.repo` (`target="_blank" rel="noopener"`). Links use the global `a` style ([../theme.md](../theme.md)); no CSS module.
