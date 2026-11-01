# src/pages/PuzzleModal.tsx

Skládačka section: the puzzle in a modal over the current page. Opened by the navbar "Skládačka" tab; not a route (open state in `Grid`, [../Grid.md](../Grid.md)).

- `export default function PuzzleModal({ open, onClose }: { open: boolean; onClose: () => void })`:
  - Calls `usePuzzle()` ([../puzzle/usePuzzle.md](../puzzle/usePuzzle.md)). The component is always mounted (only the `Sheet` content is conditional), so the pieces survive closing the modal and switching pages.
  - Renders a large `Sheet` ([../shared/components/Sheet.md](../shared/components/Sheet.md)), label `cs.puzzle.title`, with `PuzzleView` ([../puzzle/PuzzleView.md](../puzzle/PuzzleView.md)); its close button and Esc → `onClose`.
