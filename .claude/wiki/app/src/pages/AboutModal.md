# src/pages/AboutModal.tsx

"O programu" modal, opened by the navbar info icon (open state in `Grid`, [../Grid.md](../Grid.md)): what the app is for, which version runs, the keyboard shortcuts and the licence notice the GPL asks an interactive program to show (§5d), with links to the licenses and the source code, and the source of the explanations (the GNU sed manual).

- `LINKS` (module constant): `licenses` `licenses.txt`, `source` `source.tar.gz` (both made by the build's `postbuild`, see [../../../structure.md](../../../structure.md); relative, so they resolve in the app's folder, which under `HashRouter` is always the page URL), `repo` `https://github.com/Danneschs/sed-id`, `manual` `https://www.gnu.org/software/sed/manual/` (the GNU sed manual).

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

- `export default function AboutModal({ open, onClose })`: small `Sheet` → `SheetCard` (title `cs.about.title`, close → `onClose`) containing the `cs.about.text` paragraphs, a `<p>` with the version ([APP_VERSION](../shared/version.md)): with `tag` a link `cs.about.version.official(tag)` "Verze v0.2.0" → `${LINKS.repo}/releases/tag/${tag}` (`target="_blank" rel="noopener"`), else `cs.about.version.dev` "Vývojová verze (neoficiální)" and, when `describe` is known, " · " + `<code>describe</code>`; then `h3` `cs.about.shortcuts` and `ShortcutList` ([../shared/components/ui/ShortcutList.md](../shared/components/ui/ShortcutList.md)), then `h3` `cs.about.license.title`, a `<p>` `cs.about.license.text`, a `<p>` with the source of the explanations (`license.manual[0]`, link `license.manual[1]` → `LINKS.manual` (`target="_blank" rel="noopener"`), `license.manual[2]`: "Vysvětlení příkazů a regulárních výrazů vychází z manuálu GNU sedu.") and a `<p>` with three links separated by " · ": `license.licenses` → `LINKS.licenses`, `license.source` → `LINKS.source` (`download`), `license.repo` → `LINKS.repo` (`target="_blank" rel="noopener"`). Links use the global `a` style ([../theme.md](../theme.md)); no CSS module.
