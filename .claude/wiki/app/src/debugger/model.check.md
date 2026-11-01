# src/debugger/model.check.ts

Self-check of [model.md](model.md), run by `npm run check` (`node --experimental-strip-types --no-warnings`). No test framework; imports use `.ts` extensions (`./model.ts`, `./types.ts`).

- Local `assert`: `deepEqual(actual, expected, note)` compares `JSON.stringify`; `same(actual, expected, note)` checks identity. Failure throws `Error` with Czech message ("čekáno / dostáno").
- Fixture layout: columns `[['script','input'], ['debugger'], ['steps']]`, widths `[1,2,3]`.
- Fixture tree: `a, b, blk{c}, d` (`piece()` helper; `ids()` maps tree to nested id arrays).

## Covered cases
- `moveZone`: before/after in column; emptied column disappears with its width; `left` adds column width 1; `right` appends column; zone onto itself returns same object.
- `moveNode`: index counts before removal (`a` → index 2 gives `b, a, blk, d`); move to front; move into block; move out of block to end; block into itself returns same tree.
- `shiftNode`: down, up, first can't go up, last-in-block can't go down (same object).
- `toScript`: address forms, `s` with flags, block with indented child, label ignores address → `'1!G\ns/a/b/g\n/^#/{\n  b konec\n}\n:konec'`. Note: the `s` node with `addressKind 'all'` and `address '/x/'` emits no address.

Success prints `model.check: vše v pořádku`; any failure exits with the thrown error.
