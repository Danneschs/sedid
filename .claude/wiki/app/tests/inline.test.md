# tests/inline.test.ts

Vitest tests (imports from `vitest`, no globals) for [parseInline](../src/guide/inline.md). Cases:

- code between text: `` a `s/x/y/` b `` → text, code, text
- bold: `**cyklus** je` → bold, text
- plain text without marks → one text part
- unclosed marker stays text
- no bold inside code: `` `**x**` `` → one code part `**x**`
- empty string → `[]`
