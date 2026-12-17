# tests/frames.test.ts

Vitest tests for [frames](../src/guide/frames.md); `frames` cases run real sed via [recordArgs](recordArgs.md). Cases:

- diffText replaces a word: `kočka leží na okně` to `pes leží na okně`
- diffText scattered case changes (`kOčkA leží nA Okně`)
- diffText equal strings and empty sides (`abc`/`abc`, `""`/`ab`, `ab`/`""`, `""`/`""`)
- diffText keeps an emoji whole
- diffText over the limit gives one removed+added pair
- frames of `s/kočka/pes/` on the lesson file: 10 frames, frame 0 empty, 3 cycles, no hold, `s` step diff, end of cycle prints `pes leží na okně\n` from the pattern
- `1i Zvířata:`: the `i` frame prints `Zvířata:\n` from the command
- `-n p`: `p` prints from the pattern, end of cycle adds `""` with `from` null
- `1!G;h;$!d`: `showHold` is true
- a read frame shows the new line whole: the reads of cycles 1 and 2 of `s/kočka/pes/` are one `same` segment each (`kočka leží na okně`, `pes spí na gauči`)
- `n;d` on the lesson file: the `n` frame is one `same` segment `pes spí na gauči`
- `x` on `a\nb\n`: first `x` gives `[]` (empty hold swapped in), second gives `same "a"`; `1h;2g`: the executed `g` gives `same "a"`
