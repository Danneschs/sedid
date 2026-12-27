# src/debugger/components/Program.tsx

The program as sed parsed it: labels as headings, commands under a label indented, one command per row with a breakpoint toggle and its name and explanation as a tooltip; a command with a regex says under its code what it does, an s also what it did in the current cycle (in ink on the current row, grey on the others); a jump shows its target and the target label lights up. Visual only. Styles: [Program.module.md](Program.module.md). Texts: `cs.program` ([../../cs.md](../../cs.md)); tooltips from [commandInfo](../../shared/commandInfo.md).

`Program({ program: ProgramRow[], current?: number, outcomes? = {}, breakpoints: number[], onToggleBreakpoint?, onPuzzle?, collapsed?, onToggle? })`:
- `program`: rows from `programRows` ([../view.md](../view.md)), commands as sed printed them; `a`/`i`/`c` texts may span lines and are shown whole.
- `current`: index of the current row; `outcomes`: `Record<number, Outcome>` by program index ([../types.md](../types.md), `Run.outcomes`); `breakpoints`: indexes with a breakpoint.
- `collapsed`, `onToggle`: passed to the Panel (collapse toggle).
- `onPuzzle`: opens the command of the run in the puzzle as blocks; without it there is no button.
- Renders [Panel](../../shared/components/ui/Panel.md) titled "Program" with meta "jak ho rozebral sed" (`.subtitle`: shortened, then hidden in a narrow panel) followed by a [PuzzleButton](../../shared/components/PuzzleButton.md) ("Do skládačky" → `onPuzzle`, only when `onPuzzle` is given), body `<ol>`. No line numbers. Rows (`<li>`, `aria-current="step"` when current, `title` on a label = `name: explanation` from `commandInfo(t, ":")`; on a command = `name: explanation` from `commandInfo(t, letter)`, none for an unknown letter):
  - label row: an empty cell (no breakpoint) and `name:` in a `<pre>`;
  - command row: a breakpoint `<button>` with `aria-pressed`, `aria-label` `t.program.breakpoint(code)` ("Breakpoint u {code}") and `title` with the key F9, click calls `onToggleBreakpoint(index)`; the code in a `<pre>` (indented when `nested`); for a jump (`jump` set) a marker `↩ {label name}` or `↩ konec` (`t.program.toEnd`) with `aria-label` `t.program.jump(target)` ("Skočí na {target}");
  - with `detail` (s, y, a single regex address): a `<p>` (`.detail`, indented like the code when `nested`) under the code with `describeText(t, detail, letter)` ([describeText](../../shared/describeText.md)), its line breaks kept;
  - a row with an entry in `outcomes`: a `<p>` (`.detail .outcome`) with private `OutcomeText`: a grey [Tag](../../shared/components/ui/Tag.md) `cs.program.outcome.tags[kind]` ("nahrazeno", "beze změny", "přeskočen"; grey also on the current row, where a blue one would vanish on the blue background), then for `replaced` `„removed“ → „added“` (`cs.describe.quote`, through [NewlineText](../../shared/components/ui/NewlineText.md) `inline`, so newlines show as `↵`), for `skipped` `cs.program.outcome.skippedWhy` "adresa nesedí"; in the description's font, grey, in ink on the current row. An s not run yet in the current cycle has no such line.
- Section colour: every row gets class `sec1`–`sec4` by `((section - 1) % 4) + 1` (none for section 0, private `sec`), which sets `--sec`; the jump marker gets the class of its target label's section.
- Target highlight: local state `hovered` = index of the jump row under the mouse or holding focus (set on mouse enter / focus, cleared on leave / blur; focus bubbles from the breakpoint button). The label row at `program[hovered].jump` and at `program[current].jump` gets `.target`.
- Breakpoints belong to commands, not script lines: one line `1!G;h;$!d` is three commands.

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).

Tour mark ([tour/stops](../../tour/stops.md)): `data-tour="program"` on the Panel.
