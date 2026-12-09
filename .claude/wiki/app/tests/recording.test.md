# tests/recording.test.ts

Vitest tests for [buildRecording](../src/shared/sed/recording.md) against real sed-wasm via [recordArgs](recordArgs.md). Input is `vstup.txt` unless noted.

Cases:
- sample run: `1!G;h;$!d` on `A\nB\nC\n` → 15 steps, cycles of 5/5/5, the full `steps[6]` object, outputs 0 / 6, tags, empty pattern after `$!d`
- empties the pattern after d and c (`2c\` + `NOVY`): the `c` step and the next `endCycle` have `""`, output `a\nNOVY\n`
- D restarts the cycle (`$!N;P;D`): cycle lengths 4/3/4, cycle 2 starts with `N`, last `D` has `""`
- q ends with an end step (`2q`): 2 cycles, last event `endCycle`, output `A\nB\n`
- appended text belongs to the end of its cycle (`1a` + `1r r.txt`): last step of cycle 1 has output 7
- source lines: `p` over `a.txt`+`b.txt` (third read → `b.txt` line 1), `-s -n $=` (third read line 1), `$!N` across files (the `N` step → `b.txt` line 1)
- a step takes the file from a record only when it consumes a line (`-n $p a.txt b.txt`): the `$p` step on line 2 stays `a.txt:2`, the read of line 3 is `b.txt:1`
- no source for a file the run changed (`-i`)
- blocks (`/b/{s/b/B/;p}`): a `}` step exists, `{` on line 1 is tagged `skipped`
- limit (`:a;ba`, limit 12): `limit` true, 13 steps, 1 cycle
- no input (`p`, no files): 0 steps
- a large file takes time linear in its size: `-n /ms$/p` on a 10 000-line file (built from `runSed` + `parseTrace` directly) → `buildRecording` under 1000 ms, 30 000 steps
- marks n and N that find no next line: on the lesson input (3 lines), `N;s/\n/ + /` and `n;d` → the two `N` / `n` steps have `noNextLine` `undefined` then `"printed"`; `-n N;p` → `undefined` then `"silent"`
- unicode (`s/./X/` on `čau`): pattern `Xau`
