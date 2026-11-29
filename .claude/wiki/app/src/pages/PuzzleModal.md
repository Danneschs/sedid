# src/pages/PuzzleModal.tsx

Skládačka section: a modal over the current page. Opened by the navbar "Skládačka" tab; not a route (open state in `Grid`, [../Grid.md](../Grid.md)). Blocks on a Blockly canvas build a sed command. Styles: [PuzzleModal.module.md](PuzzleModal.module.md).

- `export default function PuzzleModal({ open, onClose }: { open: boolean; onClose: () => void })`: large `Sheet` + `SheetCard` ([../shared/components/Sheet.md](../shared/components/Sheet.md)), label and title `cs.puzzle.title` ("Skládačka"), close label `cs.puzzle.close` ("Zavřít skládačku"). Close button or Esc → `onClose`.
- State `script: string` (initially `""`), set by `BlocklyWorkspace.onChange` ([../puzzle/BlocklyWorkspace.md](../puzzle/BlocklyWorkspace.md)). It and the blocks live only while the modal is open: `Sheet` unmounts its children on close, so reopening starts empty.
- Body:
  - `.canvas` with the `BlocklyWorkspace`; while `script` is `""` an overlay hint `cs.puzzle.emptyCanvas` ("Sem přetáhni první dílek z krabičky vlevo.") is shown over it.
  - `<section aria-label=cs.puzzle.result>` with `h3` `cs.puzzle.result` ("Výsledný skript") and `<pre><code>` = `shellCommand(script)` ([../puzzle/SedBlocks.md](../puzzle/SedBlocks.md)), e.g. `sed 's/a/b/g'`; empty workspace shows `sed ''`.
