# tests/scriptCheck.test.ts

Vitest tests for [scriptCheck](../src/puzzle/scriptCheck.md) against real sed-wasm. Cases:

- `""` and a valid script with an address block, `a`, a label and a jump → `null`
- refused scripts give sed's message: `s/\(a/b/` → "Unmatched ( or \(", `b nikde` → "can't find label for jump to `nikde'", `y/ab/c/` → "different lengths"
- `e echo hi` + `w out.txt` → `null` (parsed, not run)
