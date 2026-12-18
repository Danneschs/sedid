# tests/guide.test.ts

Vitest tests (imports from `vitest`, no globals) of the guide's data in `guide` of both languages ([../src/cs.md](../src/cs.md), [../src/en.md](../src/en.md)), run through [record](../src/shared/sed/record.md) on one file `guide.exampleFile` (`vstup.txt` / `input.txt`) with the example's `input`.

- `describe.each` over `texts` ([lang](../src/shared/lang.md)): the blocks below run once for `cs` and once for `en`.
- `examples`: every `{ example }` block of `guide.lessons` as `[lesson number (1-based), Example]`.
- **lessons**
  - every lesson has an example: the set of lesson numbers in `examples` has as many items as there are lessons.
  - `lesson %i example runs` (one case per example): `record` gives a recording, sed status 0, `limit` false, at least one step and at most [`MAX_STEPS`](../src/guide/frames.md) (40) steps, so the player's dots fit.
- **reference**
  - `%s prints what it says` (one case per entry of `guide.reference.examples`): the recording's `output` equals the written `output`.
- **languages**: `en` has the same lessons with the same block kinds in the same order (paragraph, `example`, `remember`) as `cs`, and reference examples for the same commands.
