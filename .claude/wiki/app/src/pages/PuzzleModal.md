# src/pages/PuzzleModal.tsx

Skládačka section: a modal over the current page. Opened by the navbar "Skládačka" tab; not a route (open state in `Grid`, [../Grid.md](../Grid.md)). Placeholder.

- `export default function PuzzleModal({ open, onClose }: { open: boolean; onClose: () => void })`: small `Sheet` + `SheetCard` ([../shared/components/ui/Sheet.md](../shared/components/ui/Sheet.md)), label and title `cs.puzzle.title` ("Skládačka"), close label `cs.puzzle.close` ("Zavřít skládačku"), body `cs.placeholder` ("Připravujeme."). Close button or Esc → `onClose`.
