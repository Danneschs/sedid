# tests/view.test.ts

Vitest tests for [view](../src/debugger/view.md), against real sed via [record](../src/shared/sed/record.md) on `vstup.txt`. Cases:

- programRows of `-E ':a;N;$!ba;s/\n/ /g;tx;s/^/-/;:x'`: as many rows as commands; label `a`, `N`, `b` → 0, `s`, `t` → 6, `s` (all nested), label `x`
- programRows with `extended` of `-E 's/(a)/b/'`: the row's `detail.s.regex` starts with a group
- programRows sections: `:a;N;$!ba;s/x/y/;tx;s/^//;:x` → `[1,1,1,1,1,1,2]`, `p;:a;p` → `[0,1,1]`
- programRows of `/a b/b;p`: the `b` is a command row, not nested, `jump` `"end"` (the regex space is no label)
- programRows of `-n '/x/{:a;p};b a'`: the label inside the block is named `a` (sed prints it indented), the final `b` points at it (row 1)
- programRows of `/b/b b;/a/T z;p;:b;:z`: the first jump points at label `b` (row 3), the `T` at label `z` (row 4)
- toRun `outcomes` of `s/pes/kočka/` on `malý pes`: at the s step `{ 0: replaced "pes" → "kočka" }`; `s/pes/pesík/` → `"" → "ík"`; `s/l/L/` on `hello` → `"l" → "L"` (pattern `heLlo`); `s/a/b/g` on `a-a` → one span `a-a` → `b-b`; `s/x/y/;/z/s/a/b/` on `a` → `unchanged` and `skipped`
- toRun `outcomes` of `s/a/b/` on `a`/`c`: none at the first read, `replaced` in cycle 1, none at the read of cycle 2, `unchanged` at its s
- toRun `readLine`: `{ text: "c", source: vstup.txt:2 }` in cycle 2 of `s/a/b/`; `null` in cycle 2 of `$!N;P;D` (started by `D`)
- toRun `printed` of `sed p` on `A`/`B`: read `""`, p `"A\n"`, end of cycle `"A\n"`, then the same for `B`
- toRun of `1!G;h;$!d` on `A`/`B`/`C` at index 6: current step 7 of 15 in cycle 2, `expanded` `[2]`, breakpoints passed through, `program[0]` is the command row `1! G`, cycles 1 and 3 collapsed (size 5, no steps), cycle 2 lists its 5 steps
- toRun of `:a;s/x//;ta` on 100 `x`: the single cycle is longer than `STEP_WINDOW`, lists exactly `STEP_WINDOW` steps including step 101, hidden before + listed + hidden after = size
- toRun at the last step with cycle 1 opened by hand: cycle 1 lists from step 1, nothing hidden before
- terminalEntry: `sed p | sort` gives `{ refusal: "operator" }`; `sed 's/a/b'` gives sed's `unterminated` error and no notice; `sed p` on `A` gives output `A\nA\n` only; `sed p` on an empty file gives notice `noInput`
- entryLines: output and stderr without their last newline; a refusal gives one `error` line with its text; the stepped entry with empty output keeps an empty `out` line first and ends with a `dim` step line holding `terminal.stepping(1, 3)` and `output.nothingToStep`
- terminalText: `$ sed p`, its output, `$ ls`, the refusal text, joined by newlines without empty lines
- shareLog: empty terminal gives `{ command: "", log: [] }`; two entries give the last one's command and the first as the log; a stepped entry among others gives its command and all the other entries
- steppingEntry of `sed p` on `A`/`B`: at index 0 output `""` and `stepping` 1 of 6; at index 5 the whole output
