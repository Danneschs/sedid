# src/debugger/components/Program.tsx

The program as sed parsed it, one command per row, with the current command highlighted and a breakpoint toggle on each row. Visual only. Styles: [Program.module.md](Program.module.md). Texts: `cs.program` ([../../cs.md](../../cs.md)).

`Program({ program: ProgramRow[], current?: number, breakpoints: number[], onToggleBreakpoint?, onPuzzle? })`:
- `program`: rows from `programRows` ([../view.md](../view.md)); each shows its `code`, commands as sed printed them; `a`/`i`/`c` texts may span lines and are shown whole.
- `current`: index of the current command; `breakpoints`: indexes with a breakpoint.
- `onPuzzle`: opens the command of the run in the puzzle as blocks; without it there is no button.
- Renders [Panel](../../shared/components/ui/Panel.md) titled "Program" with meta "jak ho rozebral sed" followed by a [PuzzleButton](../../shared/components/PuzzleButton.md) ("Do skládačky" → `onPuzzle`, only when `onPuzzle` is given), body `<ol>`. Each row (`<li>`, `aria-current="step"` when current) has:
  - the number (index + 1);
  - a breakpoint `<button>` with `aria-pressed`, `aria-label` "Breakpoint na řádku N" and `title` with the key F9; click calls `onToggleBreakpoint(index)`;
  - the code in a `<pre>`.
- Breakpoints belong to commands, not script lines: one line `1!G;h;$!d` is three commands.

Used by [../../pages/DebuggerPage.md](../../pages/DebuggerPage.md).
