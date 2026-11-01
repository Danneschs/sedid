# src/debugger/StepsZone.tsx

Steps zone: timeline grouped by cycle; click jumps to a step.

## `StepsZone({ state, actions, headProps }: ZoneProps)`
- `Panel` title `cs.zones.steps`, collapse → `toggleZone('steps')`; `extras` (only with a run) = dark `ContextPill` with `cs.steps.count(run.total)` (e.g. "13 kroků").
- With run: `Timeline` ([../components/Timeline.md](../components/Timeline.md)) — `cycles` mapped through `timelineStep` ([describe.md](describe.md)), `current = run.current.step`, `hiddenBefore`, `hiddenAfter`, `onSelect` → `jumpToStep`.
- Without run: `EmptyNote cs.steps.empty`.
