# src/shared/describeText.ts

Composes the sentence of a described command ([sed/describe](sed/describe.md) `CommandDetail`) from the word functions in `cs.describe` / `en.describe` ([../cs.md](../cs.md)). The only walker over regex and replacement parts; texts hold no structure beyond single phrases. Tests: [../../tests/describeText.test.md](../../tests/describeText.test.md).

- `describeText(t: Texts, detail: CommandDetail, letter: string): string` → one sentence, first letter capitalized, ending with a period:
  - `address` → lead clause `describe.address(regex, negated)` ("Na řádcích, kde je …" / "kde není …"), then `: ` and the main clause; an address without s/y continues with the command's own explanation (`commandInfo(t, letter)[1]`, [commandInfo](commandInfo.md)) without its final period.
  - `s` → `describe.subst(regex, change)` + `icase` + count + `print`. Count: `nth(n)` with `nth`, `every` with `global`, else `first` ("jen první výskyt na řádku"); left out when the regex starts with `^` or ends with `$` (one match per line).
  - change: empty replacement → `remove` ("smaže"); one text → `replaceText(quoted)`; otherwise `replaceParts` of the parts joined by `plus` (text quoted, `match` "celá shoda", `groupRef(n)`, raw quoted).
  - `y` → `translate(from, to, pairs)` with pairs `a→x, b→y`.
- Regex noun phrase (private): `null` → `lastRegex`; exactly `^.` → `firstChar`, `.$` → `lastChar`; a sequence = its parts joined by `then` (`, za ním `), with a leading `^` / trailing `$` as suffix `atStart` / `atEnd` / both `wholeLine`; empty → `empty`. Parts: text (`char` for one character, else `text`, quoted), `start`, `end`, `any`, `newline`, set (`set(items, negated)`: a range `a–z`, a POSIX class via `classes` or quoted, a character quoted), `repeat(phrase, min, max)`, group (`group(n, inner)`, numbered in the order the parentheses open), or (options joined by `or`), `backref(n)`, raw quoted as written.
- Quoting: `describe.quote`, with a newline and a tab shown as `\n` and `\t`.
