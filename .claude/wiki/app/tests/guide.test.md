# tests/guide.test.ts

Vitest tests (imports from `vitest`, no globals) of the guide's data in `cs.guide` ([../src/cs.md](../src/cs.md)), run through [record](../src/shared/sed/record.md) on one file `vstup.txt` with the example's `input`.

- `examples`: every `{ example }` block of `cs.guide.lessons` as `[lesson number (1-based), Example]`.
- **lessons**
  - every lesson has an example: the set of lesson numbers in `examples` has as many items as there are lessons.
  - `lesson %i example runs` (one case per example): `record` gives a recording, sed status 0, `limit` false, at least one step and at most [`MAX_STEPS`](../src/guide/frames.md) (40) steps, so the player's dots fit.
- **reference**
  - `%s prints what it says` (one case per entry of `cs.guide.reference.examples`): the recording's `output` equals the written `output`.
