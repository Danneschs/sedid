# tests/runSed.test.ts

Vitest tests for [runSed](../src/shared/sed/runSed.md), run against the real sed-wasm in Node. Input is one file `vstup.txt`. Cases:

- runs sed with the trace: `1!G;h;$!d` on `A\nB\nC\n` → status 0, stream contains `\x1e{"e":"run"}\n` and `C\nB\nA\n`
- reports a script error: `s/a/b` → status 1, stderr ``sed: -e expression #1, char 5: unterminated `s' command``, no `run` record
- reports a missing input file: `p nic.txt` → status 2, stderr `sed: can't read nic.txt: No such file or directory`
- returns the exit code of q: `2q5` → status 5
- reads files back after -i: `-i s/a/X/` → files contain `vstup.txt` = `X\nb\n`
- returns files written by w: `w out.txt` → files contain `out.txt` = `a\nb\n`
- stops at the step limit: `:a;ba` with `limit: 12` → status 4, stream ends with `\x1e{"e":"limit"}\n`
- cuts a too large stdout: `p` on 50 lines with `cap: 100` → `tooLarge` true
