# tests/record.test.ts

Vitest cases for [record](../src/shared/sed/record.md), against real sed-wasm. Input: three lines in `vstup.txt`.

| Case | Expectation |
|---|---|
| records a command line | `sed 's/kočka/pes/' vstup.txt`: status 0, 9 steps, output with every `kočka` replaced |
| refuses a pipe | `sed p \| sort` gives `{ refusal: "operator" }` |
| has no recording for a bad script | `sed 's/a/b' vstup.txt` gives `recording: null` |
| shows non-ASCII in the program text | `sed 's/kočka/pes/' vstup.txt` gives `recording.program` `["s/kočka/pes/"]` and `letters` `["s"]` |
| puts $(command) for the output of e | on `v.txt`: `1e date` → `$(date)` before line 1; `e` on `echo ahoj` / `expr 2 + 3` → `$(echo ahoj)` / `$(expr 2 + 3)`; `s/.*/echo [&]/e` → `$(echo [a])` / `$(echo [b])`; `recording.shell` is true each time |
| has no shell flag without e | `sed p vstup.txt` gives `recording.shell` false |
