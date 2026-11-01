# src/puzzle/Field.tsx

Labelled form inputs. Styles: [Field.module.md](Field.module.md).

## `Field({ label, value, onChange?, mono?, hint? })`
- Visible `<label>` above the `<input>` (never placeholder-only), linked by `useId()`.
- `mono` → monospace input; `hint` → `<p id="{id}-hint">` + `aria-describedby`.
- No `onChange` → `readOnly`. `spellCheck={false}`.

## `ChoicePills<T>(props: ChoiceProps<T>)`
- `<fieldset>` + `<legend>` label; real radio inputs (shared `name` from `useId()`) rendered as pills; active pill dark.
- `onChange(value)` on selection; no `onChange` → `readOnly`.

`ChoiceProps` from [../shared/components/Controls.md](../shared/components/Controls.md). Used by [PuzzleView.md](PuzzleView.md) and the catalog.
