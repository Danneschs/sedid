# src/puzzle/model.check.ts

Self-check of [model.md](model.md), run by `npm run check` after [../debugger/logic/model.check.md](../debugger/logic/model.check.md). No test framework; imports use `.ts` extensions (`./model.ts`, `./types.ts`). Same local `assert` (`deepEqual` by `JSON.stringify`, `same` by identity; Czech failure messages).

- Fixture tree: `a, b, blk{c}, d` (`piece()` helper; `ids()` maps the tree to nested id arrays).

## Covered cases
- `moveNode`: index counts before removal (`a` → index 2 gives `b, a, blk, d`); move to front; move into block; move out of block to end; block into itself returns same tree.
- `shiftNode`: down, up, first can't go up, last-in-block can't go down (same object).
- `toScript`: address forms, `s` with flags, block with indented child, label ignores address → `'1!G\ns/a/b/g\n/^#/{\n  b konec\n}\n:konec'`. Note: the `s` node with `addressKind 'all'` and `address '/x/'` emits no address.

Success prints `puzzle model.check: vše v pořádku`; any failure exits with the thrown error.
