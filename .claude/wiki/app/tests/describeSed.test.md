# tests/describeSed.test.ts

Vitest check of [describeCommand](../src/shared/sed/describe.md)'s regex reading against real sed-wasm (through [record](../src/shared/sed/record.md)): from the parts we read, it builds texts the regex should match as a whole, and sed must agree. The test owns no parser of its own beyond finding a printed regex's end.

## Cases
- `CORPUS`: regexes as a user writes them in `s/…/X/`, BRE or ERE (`ere`): `pes`, BRE `a+` (literal) and `a\+`, `a\?b`, `*a` and `^*a` (literal star), `a\{2,3\}`, `a\{,2\}b`, `^a\{2,3\}$`, `[^a-z]`, `^[[:digit:]]\+$`, `[a-c]\{2\}`, `\(ab\)\1`, `a\|b`, `\(a\|bc\)*d`, `^.*\n`, `x*`, `a.b$`; ERE `a+`, `a\+` (literal), `a?b`, `a{2,3}`, `a{,2}b`, `^(ab)+c$`, `(ab)\1`, `a|b`, `(a|bc)+d`, `^(x|y)z$`, `[[:alpha:]]+[0-9]`, `\(ab` (literal parenthesis), `([^ ]+) ([^ ]+)`; GNU class escapes: BRE `\w\+`, `a\sb`, `\S\W`, `^\w\{2\}$`, ERE `\w+\s\w+`, `^\s*\S+$`.
- Guide regexes (private `guideRegexes`): every lesson and reference example of both languages ([cs](../src/cs.md), [en](../src/en.md)) runs once; for each program entry with a single regex address or an s, the printed regex (private `printedRegexes`: after a leading `/`, and after `s/`, up to the first unescaped `/`, `regexEnd`) is turned back into script form (private `source`: sed's print doubles every backslash, `\/` and `\n` stay), with the run's `extended`. Duplicates are checked once.

## Helpers
- `run(re, ere, text)`: `sed -z [-E] 's/RE/X/' in.txt` (`quoteWord`) on exactly `text`; returns sed's `output` and `describeCommand` of sed's print of the command (its `s.regex`). `-z` lets a sample hold `\n`.
- `sample(parts, mode)`: a text the parts match as a whole, or `null` (a `raw` part other than a class escape, or a set with no sure character). Text → itself; any → `x`; newline → `\n`; anchors → nothing; set → its first item (a range's start; for a class or a negated set the first of `CANDIDATES` that is in it / outside all items, by `CLASSES`: ASCII approximations of the POSIX classes); repeat → `min` copies, or with `mode.upper` `min(max ?? min + 1, min + 2)`, or `min − 1` for `mode.fewer`; group → its parts, remembered by its number (order of opening parentheses) for a backref; or → option `mode.option` (clamped); raw → `ESCAPES`: `\w` → `a`, `\W` → `!`, `\s` → space, `\S` → `a`; a zero-width escape (`\b`, `\<`, `\``, …) builds nothing (`null`).
- `allParts`: every part, nested ones too.

## Checks (per case)
- "matches, as a whole, every text built from how we read it": a guide regex must read the same in `s/…/X/` as in its example; samples for every option index × (fewest, more copies), deduplicated; none for the empty regex or a part that builds nothing (zero-width escape); an empty sample is skipped (sed reads no line); each must give output `X`; a corpus case must check at least one sample.
- "does not match as a whole with one required copy fewer": only for regexes anchored at both ends; per repeat with `min ≥ 1`, the sample with one copy fewer must not give `X`.
