# tests/lang.test.ts

Vitest tests (imports from `vitest`, no globals) for [lang](../src/shared/lang.md). `localStorage` is stubbed with a `Map` and `navigator` with `{ language }` (`vi.stubGlobal`). Cases:

- `isLang`: true for `cs`, `en`; false for `de`, `""`, `toString`, `null`, `1`
- `initialLang` without a saved choice: `cs-CZ`, `cs`, `sk-SK` → `cs`; `en-US`, `de`, `""` → `en`
- `initialLang` prefers the saved `sed-id:lang` (`en` over a Czech browser) and ignores an invalid one (`de` → browser language)
