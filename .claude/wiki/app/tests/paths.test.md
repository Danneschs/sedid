# tests/paths.test.ts

Vitest tests for [parseGuidePath](../src/guide/paths.md) (8 lessons). Cases:

- `lekce/1`, `lekce/8` → `{ lesson: 1 }`, `{ lesson: 8 }`
- `prirucka/prikazy`, `prirucka/s` → `{ topic }`
- `""`, `lekce/0`, `lekce/9`, `lekce/x`, `lekce/1/2`, `prirucka/nic`, `nic` → `null`
