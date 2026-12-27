# src/debugger/components/Steps.tsx

All steps of the run grouped by sed cycle. Visual only. Styles: [Steps.module.md](Steps.module.md). Texts: `cs.zones.steps`, `cs.steps` ([../../cs.md](../../cs.md)).

`Steps({ cycles: CycleRows[], current: number, expanded: number[], onJump?, onToggleCycle?, sections? = [], collapsed?, onToggle? })` (`CycleRows` from [../types.md](../types.md); `Step` from [../../shared/sed/types.md](../../shared/sed/types.md)):
- [Panel](../../shared/components/ui/Panel.md) titled "Kroky", meta = total step count, the sum of the rows' `size` ("15 kroků"); `collapsed` and `onToggle` go to the Panel (collapse toggle, `side="end"`: Steps collapses to the right).
- Per cycle, a header button (`aria-expanded`, `onToggleCycle(n)`):
  - expanded: "Cyklus N";
  - collapsed: "Cyklus N · K kroků" (K = `size`);
  - followed by `▸`, turned down when expanded.
- An expanded cycle (number in `expanded`) lists the steps of its row (`steps`, a window of the cycle) as buttons in an `<ol>` (`onJump(n)`; `aria-current="step"` on the current one). When the window leaves steps out, a muted `<li>` (class `more`) comes first with `cs.steps.hiddenBefore(hiddenBefore)` ("19801 dřívějších kroků není zobrazeno") and/or last with `cs.steps.hiddenAfter(hiddenAfter)` ("… dalších kroků není zobrazeno"). Each step button gets the section colour class (`sec1`–`sec4`, private `sec`) of `sections[step.command]` (`sections` = `ProgramRow.section` per program entry; none for read/end steps or section 0), and a `title` = `describeText(t, event.detail, event.command)` ([describeText](../../shared/describeText.md)) when it is a command step with a `detail`, and:
  - the step number;
  - a label (private `Label`): "Načten řádek L", the command's code, or "Konec cyklu";
  - on the right a [Tag](../../shared/components/ui/Tag.md) per step tag: `pattern` blue; `hold`, `output` ("výstup") and `skipped` ("přeskočen") grey.
- A skipped command step (`event.skipped`) has grey text; the current step has a blue background.
- The cycles sit in one wrapper `<div>` (ref). An effect on `current` and `collapsed` (expanding remounts the list scrolled to the top; also on mount) scrolls the Panel body (the wrapper's parent) just enough to show the current step's row (`[aria-current="step"]`): its `scrollTop` moves to the row's top when the row is above, or so the row's bottom meets the bottom edge when it is below; nothing when visible or when there is no such row (its cycle is not in `expanded`). Instant, no smooth scroll. `scrollIntoView` is not used because it also scrolls `overflow: hidden` ancestors and the page.

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).

Tour mark ([tour/stops](../../tour/stops.md)): `data-tour="steps"` on the Panel.
