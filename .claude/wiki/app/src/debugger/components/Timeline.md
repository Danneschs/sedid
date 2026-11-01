# src/debugger/components/Timeline.tsx

Step timeline grouped by cycle. Current step yellow, past steps grey. Styles: [Timeline.module.md](Timeline.module.md).

## Types
- `StepTag = keyof typeof cs.steps.tags` → `'pattern' | 'hold' | 'output' | 'skipped'`.
- `Step = { n: number; label: string; mono?: boolean; tags: StepTag[] }` — `mono` = label is code (a command), not a sentence.
- `Cycle = { n: number; steps: Step[] }`.

## `Timeline({ cycles, current, hiddenBefore?, hiddenAfter?, onSelect? })`
- Optional `<p>` with `cs.steps.hiddenBefore(n)` / `hiddenAfter(n)` when non-zero.
- Per cycle: `h3` with a round node number + `cs.steps.cycle(n)`, then `<ol>` of step buttons: number, label (mono or text), tags as `Chip`s (`kind = tag`, text `cs.steps.tags[tag]`). Step `n < current` → class `past`; `n === current` → `aria-current="step"`. Click → `onSelect(n)`.
- Auto-scroll: when `current` changes (not on first render, to avoid scrolling the page), the current button is `scrollIntoView({ block: 'nearest' })`.

Used by [../zones/StepsZone.md](../zones/StepsZone.md); rows built by `timelineStep` in [../logic/describe.md](../logic/describe.md). `StepTag` used in [../state/types.md](../state/types.md).
