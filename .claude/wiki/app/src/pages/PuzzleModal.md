# src/pages/PuzzleModal.tsx

Skládačka section: a modal over the current page, opened by the navbar "Skládačka" tab (not a route; state in `AppFrame`, [../App.md](../App.md)). Placeholder.

- `export default function PuzzleModal({ open, onClose }: { open: boolean; onClose: () => void })`: small `Sheet` + `SheetCard` ([../components/Sheet.md](../components/Sheet.md)) titled `cs.nav.puzzle`, close label `cs.puzzle.close`, body `cs.placeholder`. Close button or Esc → `onClose`.
- Separate from the debugger's own puzzle modal ([../debugger/PuzzleSheet.md](../debugger/PuzzleSheet.md)), which is unchanged.
- Debugger keyboard shortcuts ([../debugger/shortcuts.md](../debugger/shortcuts.md)) are not blocked while it is open (they check only the debugger's own modals).
