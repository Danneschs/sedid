# src/shared/components/ui/Sheet.tsx

Modal window over a blurred backdrop using native `<dialog>`; opening and closing are animated in CSS. Styles: [Sheet.module.md](Sheet.module.md).

## `Sheet({ open, label, onClose?, size = 'large', children })`
- `size`: `large` = puzzle (≈ whole window), `small` = short content (About).
- Effect syncs the imperative dialog with `open`: `showModal()` when opening, `close()` when closing.
- `onCancel` (Esc): `preventDefault()` then `onClose()` — state decides closing, not the browser.
- `onClose` (browser closed it itself, e.g. second Esc): calls `onClose()` if `open` is still true.
- Backdrop click: `onPointerDown` notes whether the press was on the backdrop (target is the dialog itself and the point lies outside its box, private `outside(e)`); `onClick` calls `onClose()` only when the press and the click were both there. So a text selection dragged from inside to outside does not close it, and neither does a keyboard click on a button inside (its target is the button, at 0,0).
- `aria-label={label}`. Children are rendered while `open` and during the closing animation:
  - state `content` keeps the children of the last open render (set during render when they change), because a parent may render nothing for a closed sheet ([OpenFilesDialog](../../../debugger/components/OpenFilesDialog.md));
  - state `closing` becomes `true` when `open` turns `false` (set during render, compared with state `wasOpen`); then the closed dialog shows `content`;
  - the effect, after `close()`, waits for `dialog.getAnimations()` to settle and sets `closing = false`, which unmounts the content. Under reduced motion there are no animations, so this happens at once.

## `SheetCard({ title, closeLabel, onClose?, children })`
Content of a sheet: header with `h2` title and close `IconButton` (shortcut "Esc"), body below. In a large sheet the card fills the sheet and the body takes the remaining height.

Used by [../../../pages/PuzzleModal.md](../../../pages/PuzzleModal.md), [../../../pages/AboutModal.md](../../../pages/AboutModal.md), [../../../pages/ShareModal.md](../../../pages/ShareModal.md), [../../../Grid.md](../../../Grid.md) (`PuzzleNotice`) and [OpenFilesDialog](../../../debugger/components/OpenFilesDialog.md).
