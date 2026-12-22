# tests/describeText.test.ts

Vitest cases for [describeText](../src/shared/describeText.md) with the Czech texts (one group with English), on details from [describeCommand](../src/shared/sed/describe.md) of codes as sed prints them.

- `s/pes/kočka/` → "Text „pes“ se nahradí textem „kočka“ (jen první výskyt na řádku)."; with `g` → "(všechny výskyty)"; with `2` → "(jen 2. výskyt)"
- `s/^.*\n//` (a long regex) → "Libovolný znak (libovolněkrát, i vůbec), za ním nový řádek na začátku řádku\nse smaže." (break before what happens)
- `s/^.//` → "První znak řádku se smaže."; `s/.$//` → "Poslední znak řádku se smaže." (no count for an anchored regex)
- `/pes/ d` → "Na řádcích, kde je text „pes“:\n" + `cs.commands.d[1]`; `/pes/! d` → "…kde není…"; `/x/ s/a/b/` → "Na řádcích, kde je znak „x“:\nznak „a“ se nahradí textem „b“…"
- `y/abc/xyz/` → "Znaky „abc“ se přepíšou na „xyz“ (a→x, b→y, c→z)."
- constructs named: any character, a set with a range, `_` and a class, a negated set, `+` (ERE), `\{2,3\}`, a group with alternation and a backreference, newline, `$`, `^…$`, `[&]` replacement, group reference, `i` and `p` flags, the empty regex
- GNU escapes named: `\bpes\b` → "Hranice slova, za ním text „pes“, za ním hranice slova", `\w\+` → "Znak slova (jednou nebo víckrát)"; an unknown escape `\c` is quoted as written
- English: `s/pes/kočka/` and a negated address
- `s/a/b/g2` → "(od 2. výskytu dál)"; `s/x$/y/2` → "(jen 2. výskyt)" (count kept with nth); `s/^/> /mg` → "(všechny výskyty)" (kept with m)
- `/pes/I d` → "Na řádcích, kde je text „pes“ bez ohledu na velikost písmen:\n…"; ERE `a*b|c` → "(znak „a“ (libovolněkrát, i vůbec), za ním znak „b“) nebo znak „c“"; `[[:xdigit:]]` → "šestnáctková číslice"
