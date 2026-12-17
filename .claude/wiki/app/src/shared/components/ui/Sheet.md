# src/shared/components/ui/Sheet.tsx

Modal window over a blurred backdrop using native `<dialog>`. Styles: [Sheet.module.md](Sheet.module.md).

## `Sheet({ open, label, onClose?, size = 'large', children })`
- `size`: `large` = puzzle (≈ whole window), `small` = short content (About).
- Effect syncs the imperative dialog with `open`: `showModal()` when opening, `close()` when closing.
- `onCancel` (Esc): `preventDefault()` then `onClose()` — state decides closing, not the browser.
- `onClose` (browser closed it itself, e.g. second Esc): calls `onClose()` if `open` is still true.
- `aria-label={label}`; children rendered only while `open`.

## `SheetCard({ title, closeLabel, onClose?, children })`
Content of a sheet: header with `h2` title and close `IconButton` (shortcut "Esc"), body below. In a large sheet the card fills the sheet and the body takes the remaining height.

Used by [../../../pages/PuzzleModal.md](../../../pages/PuzzleModal.md), [../../../pages/AboutModal.md](../../../pages/AboutModal.md), [../../../pages/ShareModal.md](../../../pages/ShareModal.md).
