# src/shared/components/ui/Segmented.tsx

Pill with a few mutually exclusive choices (e.g. CZ | EN). Generic: no sed or section knowledge, labels come as props. Styles: [Segmented.module.md](Segmented.module.md).

- `Segmented<V extends string>({ label, options, value, onChange? })`:
  - `label: string` — `aria-label` of the group;
  - `options: { value: V; label: string }[]` — choices in display order;
  - `value: V` — the chosen one;
  - `onChange?(value: V)` — called on a click of another option (a click of the chosen one does nothing).
- Renders `<div role="group" aria-label>` with one `<button type="button">` per option, `aria-pressed` = chosen, class `.on` when chosen.

Used by [../../../Grid.md](../../../Grid.md) (language switch).
