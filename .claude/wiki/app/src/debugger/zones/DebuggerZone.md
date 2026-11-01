# src/debugger/zones/DebuggerZone.tsx

Debugger zone: hero sentence, program, both sed states and output.

## `DebuggerZone({ state, actions, headProps }: ZoneProps)`
`Panel` title `cs.zones.debugger` (no extras), collapse → `toggleZone('debugger')`. Body `Stack gap=24`:
1. `RunHero` if `run`, else `Hero` with `cs.hero.idle`.
2. `Split`:
   - `Subsection` "Program": `Program` (lines `run.program`, current `run.current.programLine`, `breakpoints`, toggle → `toggleBreakpoint`) or `EmptyNote cs.program.empty`.
   - `Stack gap=16`: `StateBox kind="pattern"` and `kind="hold"` with snapshot values/changed flags (`''` without a run).
3. `Subsection` "Výstup", `extras` = `Tabs` of `cs.outputModes` → `setOutputMode` + IconButtons `save` → `saveOutput` and `download` → `downloadOutput` (both disabled without run); body `Output {...outputView(state)}`.

## Private
- `RunHero({ run })`: `heroSentence(run.current)` ([../logic/describe.md](../logic/describe.md)); `Hero progress={step,total} context={[cs.steps.cycle(cycle), cs.hero.line(line)]} code={code}`.
- `outputView({ run, outputMode })`:
  - no run → `{ before: '', empty: cs.output.nothingYet }`
  - `all` → `{ before: run.fullOutput, empty: cs.output.nothingAtAll }`
  - `toStep` → `{ before: current.outputBefore, fresh: current.outputFresh, empty: cs.output.nothingToStep }`

Components: [../components/Hero.md](../components/Hero.md), [../components/Program.md](../components/Program.md), [../components/StateBox.md](../components/StateBox.md), [../components/Output.md](../components/Output.md), [../components/Layout.md](../components/Layout.md).
