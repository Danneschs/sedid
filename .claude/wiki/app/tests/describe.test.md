# tests/describe.test.ts

Vitest cases for [describeCommand](../src/shared/sed/describe.md). Codes are written as sed's debug printer prints them (a real backslash in a regex doubled, `/` escaped, the replacement raw). One case runs real sed through [record](../src/shared/sed/record.md).

- `s/pes/kočka/` → regex text `pes`, replacement text `kočka`, no flags
- `s/^.//` → start, any; empty replacement; `s/x$/y/` → text, end
- BRE `s/a+/b/` → text `a+`; ERE `s/ab+/b/` → text `a`, repeat of `b` 1..∞
- BRE `s/\\(ab\\)*/[\1]/g` → repeat 0..∞ of a group; replacement `[`, group 1, `]`; global
- ERE `s/(pes|kočka)/X/2` → group of an `or`; `nth` 2
- `s/[^a-z[:digit:]]/_/` → negated set `a-z`, `digit`; `s/[]\/]/x/` → set `]`, `/`
- `s/\n/ /` → newline; `s/a\/b/x/` → text `a/b`; BRE `s/a\\{2,3\\}/b/` → repeat 2..3
- raw replacement: `s/x/a/b/` → text `a/b`; `s/x/a\nb/` → text with a newline
- `s//&&/` → regex `null`, two matches; ERE `s/\n(a|b)\t[[:digit:]]+/\U&/2wout` → newline, group, tab, repeated set; replacement raw `\U`, match; `nth` 2
- `s/\\bx/y/` → raw `\b`, text `x`
- `/pes/I! d` → negated address; `  /x/ s/a/b/gp` → address and s with global, print; `// p` → address `null`
- `/a/,/b/ p`, `1,3 d`, `N` → `null`
- `y/abc/xyz/`; `y/ab//xy|/` → `ab/` → `xy|`
- real sed, `-E 's/\(ab\)+/[&]/2;/a\/b/!y/x/y/'`: in ERE `\(` is literal → text `(ab`, repeat of `)`; replacement `[`, match, `]`; second command = negated address `a/b` with y `x`→`y`
- `0,/cats/ s/dog/cat/`, `1,/xs/ s/a/b/` (a range ending in a regex with `s/` in it) → s of `dog`→`cat` / `a`→`b`, no address; `1~2! s/a/b/` → s
- `/pes/I d` → address with `icase: true` (also `/pes/I! d`)
- ERE `a{,3}` → repeat 0..3; BRE `\+a` → text `+a`; BRE `^*` → start, text `*`; `s/^/> /mg` → `multiline`, `global`
- `s/a/x\y/` → replacement text `x\y` (a literal backslash kept)
- `scriptCode`: printed `s/^.*[[:digit:]]\\{3\\}x//` → `s/^.*[[:digit:]]\{3\}x//`; `s/\\(a\\)/\1\\/g` → `s/\(a\)/\1\\/g` (replacement raw); a range `/a\\.b/I,/c\/d/! s/\\n/x/` → both addresses and the s regex undoubled; an indented `2 s/a\nb/c/` and `1! G` unchanged
- `scriptCode` of real sed's print of `s/\(a\)\.b\\c\/d/[\1]/;/x\{2\}/d` gives back the script (`/x\{2\}/ d` with sed's space)
