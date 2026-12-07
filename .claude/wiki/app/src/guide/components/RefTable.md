# src/guide/components/RefTable.tsx

Reference table of the guide (Příručka). Visual only. Styles: [RefTable.module.md](RefTable.module.md). Texts: [../../cs.md](../../cs.md) (`cs.guide.reference`).

- `RefTable({ rows: string[][], head?: string[] })`: each row is a grid; every cell but the last is syntax (`<code>`), the last is the explanation through [Inline](Inline.md). `RefRow` ([../types.md](../types.md)) rows have one code column, regex rows (bre, ere, explain) two. `head` labels the columns.
- The number of code columns goes to CSS as `--code-cols`.
