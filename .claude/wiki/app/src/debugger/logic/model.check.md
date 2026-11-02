# src/debugger/logic/model.check.ts

Self-check of [model.md](model.md) (zone layout), run by `npm run check` (`node --experimental-strip-types --no-warnings`, first of three checks; then [../../puzzle/model.check.md](../../puzzle/model.check.md) and [../sed/runSed.check.md](../sed/runSed.check.md)). No test framework; imports use `.ts` extensions (`./model.ts`, `../state/types.ts`).

- Local `assert`: `deepEqual(actual, expected, note)` compares `JSON.stringify`; `same(actual, expected, note)` checks identity. Failure throws `Error` with Czech message ("čekáno / dostáno").
- Fixture layout: columns `[['script','input'], ['debugger'], ['steps']]`, widths `[1,2,3]`.

## Covered cases
- `moveZone`: before/after in column; emptied column disappears with its width; `left` adds column width 1; `right` appends column; zone onto itself returns same object.

Success prints `debugger model.check: vše v pořádku`; any failure exits with the thrown error.
