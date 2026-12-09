# src/debugger/sample.ts

Hand-written sample data for the debugger UI (no sed run is connected). Typed by [types.md](types.md) and [../shared/sed/types.md](../shared/sed/types.md). Used by [../pages/DebuggerPage.md](../pages/DebuggerPage.md).

- `sampleView: DebuggerView`: the page while stepping `sed '1!G;h;$!d' vstup.txt` (reverse lines) on input A, B, C, at step 7 of 15.
  - `terminal`: three entries:
    - `sed -n '$p' vstup.txt` with output `C`;
    - `sed 's/a/b' vstup.txt` with sed's error ``sed: -e expression #1, char 5: unterminated `s' command``;
    - `sed '1!G;h;$!d' vstup.txt` being stepped (`stepping: { step: 7, total: 15 }`), no output yet.
  - `prompt` empty; `files`: `vstup.txt` (`A\nB\nC\n`) and `skript.sed` (`1!G\nh\n$!d\n`); active `vstup.txt`; `speed: 3`; not playing.
  - `run`:
    - `program` `["1!G", "h", "$!d"]`, breakpoint on index 1 (`h`), `expanded: [2]`;
    - `cycles`: 3 `CycleRows` of size 5, no hidden steps; only cycle 2 (expanded) carries its steps: read, `1!G` (skipped in cycle 1, else tag `pattern`), `h` (tag `hold`), `$!d` (skipped in cycle 3), end of cycle (tag `output` in cycle 3);
    - `current`: step 7 (`1!G` in cycle 2, line 2 = `vstup.txt` line 2), pattern `B\nA` (changed), hold `A`.

Private helpers `command(n, cmd, code, skipped, changed)` (a command step), `steps(c)` (the 5 steps of cycle c) and `rows(c, expanded)` (its `CycleRows`).
