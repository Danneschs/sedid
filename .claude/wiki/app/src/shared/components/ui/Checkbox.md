# src/shared/components/ui/Checkbox.tsx

Checkbox with its label. Generic: no sed or section knowledge. Styles: [Checkbox.module.md](Checkbox.module.md).

- `Checkbox({ checked, onChange?, children })`:
  - `checked: boolean`;
  - `onChange?(checked: boolean)` — called with the new state;
  - `children: ReactNode` — the label.
- Renders `<label class=checkbox>` with `<input type="checkbox">` and `children` (a click on the text toggles too).

Used by [../../../pages/PuzzleModal.md](../../../pages/PuzzleModal.md) (`-n` and `-E`).
