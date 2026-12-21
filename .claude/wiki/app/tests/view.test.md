# tests/view.test.ts

Vitest tests for [view](../src/debugger/view.md), against real sed via [record](../src/shared/sed/record.md) on `vstup.txt`. Cases:

- toRun `printed` of `sed p` on `A`/`B`: read `""`, p `"A\n"`, end of cycle `"A\n"`, then the same for `B`
- toRun of `1!G;h;$!d` on `A`/`B`/`C` at index 6: current step 7 of 15 in cycle 2, `expanded` `[2]`, breakpoints passed through, cycles 1 and 3 collapsed (size 5, no steps), cycle 2 lists its 5 steps
- toRun of `:a;s/x//;ta` on 100 `x`: the single cycle is longer than `STEP_WINDOW`, lists exactly `STEP_WINDOW` steps including step 101, hidden before + listed + hidden after = size
- toRun at the last step with cycle 1 opened by hand: cycle 1 lists from step 1, nothing hidden before
- terminalEntry: `sed p | sort` gives `{ refusal: "operator" }`; `sed 's/a/b'` gives sed's `unterminated` error and no notice; `sed p` on `A` gives output `A\nA\n` only; `sed p` on an empty file gives notice `noInput`
- entryLines: output and stderr without their last newline; a refusal gives one `error` line with its text; the stepped entry with empty output keeps an empty `out` line first and ends with a `dim` step line holding `terminal.stepping(1, 3)` and `output.nothingToStep`
- terminalText: `$ sed p`, its output, `$ ls`, the refusal text, joined by newlines without empty lines
- shareLog: empty terminal gives `{ command: "", log: [] }`; two entries give the last one's command and the first as the log; a stepped entry among others gives its command and all the other entries
- steppingEntry of `sed p` on `A`/`B`: at index 0 output `""` and `stepping` 1 of 6; at index 5 the whole output
