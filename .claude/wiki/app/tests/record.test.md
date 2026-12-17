# tests/record.test.ts

Vitest cases for [record](../src/shared/sed/record.md), against real sed-wasm. Input: three lines in `vstup.txt`.

| Case | Expectation |
|---|---|
| records a command line | `sed 's/kočka/pes/' vstup.txt`: status 0, 9 steps, output with every `kočka` replaced |
| refuses a pipe | `sed p \| sort` gives `{ refusal: "operator" }` |
| has no recording for a bad script | `sed 's/a/b' vstup.txt` gives `recording: null` |
| shows non-ASCII in the program text | `sed 's/kočka/pes/' vstup.txt` gives `recording.program` `["s/kočka/pes/"]` |
