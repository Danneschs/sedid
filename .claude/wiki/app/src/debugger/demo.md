# src/debugger/demo.ts

Demo run used until real sed is connected: script `1!G;h;$!d` (reverse lines) on input `A, B, C`. The trace is hand-written to match GNU sed and only demonstrates the UI. The whole "stepping over demo run" block is meant to be replaced by sed.wasm.

## Exports
- `demoScript = '1!G\nh\n$!d'`, `demoInput = 'A\nB\nC'`.
- `demoTotal` = number of snapshots (13).
- `demoRun(step): Run` — `program: ['1!G','h','$!d']`, `total: demoTotal`, all `cycles`, `hiddenBefore/After: 0`, `current: snapshots[step-1]`, `fullOutput: 'C\nB\nA\n'`. No bounds check (callers clamp).
- `demoEngine` — state transformers `(DebuggerState) => DebuggerState`:

| Fn | Behavior |
|---|---|
| `run(s)` | overwrites `script` and `input` with demo values, `scriptError: null`, `run: demoRun(1)`, `playing: false`; removes `stale` and `demo` notices and appends `{ id: 'demo', code: 'demo' }` |
| `goTo(s, step)` | if `s.run`: `run = demoRun(clamp(step))` (1..demoTotal); else unchanged |
| `skipCycle(s)` | goes to first snapshot of the next cycle, or the last step |
| `toBreakpoint(s)` | goes to next step after current whose `programLine` has a breakpoint, else last step |
| `playTick(s)` | no run or at end → `playing: false`; else advance one step; stop (`playing: false`) at the last step or when the new step's program line has a breakpoint |

## Trace (state after each step)

| step | cycle | programLine | event | pattern | hold | output |
|---|---|---|---|---|---|---|
| 1 | 1 | – | read 1 | A | | |
| 2 | 1 | 1 | `1!G` skipped | A | | |
| 3 | 1 | 2 | `h` | A | A | |
| 4 | 1 | 3 | `$!d` | '' | A | |
| 5 | 2 | – | read 2 | B | A | |
| 6 | 2 | 1 | `1!G` | B\nA | A | |
| 7 | 2 | 2 | `h` | B\nA | B\nA | |
| 8 | 2 | 3 | `$!d` | '' | B\nA | |
| 9 | 3 | – | read 3 | C | B\nA | |
| 10 | 3 | 1 | `1!G` | C\nB\nA | B\nA | |
| 11 | 3 | 2 | `h` | C\nB\nA | C\nB\nA | |
| 12 | 3 | 3 | `$!d` skipped | C\nB\nA | C\nB\nA | |
| 13 | 3 | – | endCycle | C\nB\nA | C\nB\nA | C\nB\nA\n |

- `Snapshot.line = cycle`; `patternChanged`/`holdChanged` compare with previous row (first row vs `''`); `outputBefore` = previous output, `outputFresh` = new suffix.
- `cycles`: 3 `TraceCycle`s; each step's `tags` = `skipped` (skipped command), `pattern`, `hold` (changed), `output` (fresh output), in that order.

Users: [useDebugger.md](useDebugger.md), [../catalog/sample.md](../catalog/sample.md).
