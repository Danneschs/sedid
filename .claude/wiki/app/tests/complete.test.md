# tests/complete.test.ts

Vitest tests for [complete](../src/debugger/complete.md), with tabs `vstup.txt`, `vystup.txt`, `soubor1.txt`. Cases:

- the first word: `s` → `sed `, `  se` → `  sed ` (leading spaces kept)
- a file name: `sed p vs` → `sed p vstup.txt `; an empty last word with one tab → that tab's name
- several matches complete to their common start: `v` with `vstup.txt`, `vstup2.txt` → `vstup`
- `null`: no match (`x`), nothing common to add (`v` with `vstup.txt`, `vystup.txt`), the word in quotes (`'s/a`)
