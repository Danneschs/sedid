# tests/record.test.ts

Vitest cases for [record](../src/shared/sed/record.md), against real sed-wasm. Input: three lines in `vstup.txt`.

| Case | Expectation |
|---|---|
| records a command line | `sed 's/kočka/pes/' vstup.txt`: status 0, 9 steps, output with every `kočka` replaced |
| knows when the regex is extended | `extended` true for `-nE`, `--regexp-extended`, `-r`; false for no option and for `-e p -e 's/E/r/'` (E inside a script) |
| shows a newline in an s command as \\n | `s/a/x\ny/` (replacement with a newline) gives `program` `["s/a/x\\ny/"]` |
| puts the command's detail on its steps | the `s/kočka/pes/` command step has `detail.s.replacement` text `pes` |
| refuses a pipe | `sed p \| sort` gives `{ refusal: "operator" }` |
| has no recording for a bad script | `sed 's/a/b' vstup.txt` gives `recording: null` |
| shows non-ASCII in the program text | `sed 's/kočka/pes/' vstup.txt` gives `recording.program` `["s/kočka/pes/"]` and `letters` `["s"]` |
| puts $(command) for the output of e | on `v.txt`: `1e date` → `$(date)` before line 1; `e` on `echo ahoj` / `expr 2 + 3` → `$(echo ahoj)` / `$(expr 2 + 3)`; `s/.*/echo [&]/e` → `$(echo [a])` / `$(echo [b])`; `recording.shell` is true each time |
| has no shell flag without e | `sed p vstup.txt` gives `recording.shell` false |
