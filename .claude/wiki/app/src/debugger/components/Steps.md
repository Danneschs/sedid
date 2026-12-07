# src/debugger/components/Steps.tsx

All steps of the run grouped by sed cycle. Visual only. Styles: [Steps.module.md](Steps.module.md). Texts: `cs.zones.steps`, `cs.steps` ([../../cs.md](../../cs.md)).

`Steps({ cycles: Cycle[], current: number, expanded: number[], onJump?, onToggleCycle? })` ([../types.md](../../shared/sed/types.md)):
- [Panel](Panel.md) titled "Kroky", meta = total step count ("15 kroků").
- Per cycle, a header button (`aria-expanded`, `onToggleCycle(n)`):
  - expanded: "Cyklus N";
  - collapsed: "Cyklus N · K kroků";
  - followed by `▸`, turned down when expanded.
- An expanded cycle (number in `expanded`) lists its steps as buttons in an `<ol>` (`onJump(n)`; `aria-current="step"` on the current one). Each button has:
  - the step number;
  - a label (private `Label`): "Načten řádek L", the command's code, or "Konec cyklu";
  - on the right a [Tag](Tag.md) per step tag: `pattern` blue; `hold`, `output` ("výstup") and `skipped` ("přeskočen") grey.
- A skipped command step (`event.skipped`) has grey text; the current step has a blue background.

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).
