# tests/sedBlocks.test.ts

Vitest tests for [SedBlocks](../src/puzzle/SedBlocks.md) on a headless `Blockly.Workspace` (texts `cs`), loaded from serialized state as after undo, paste or duplicate. Cases:

- a stack `b end` → `:end` keeps the jump: `b end;:end` (the label block is created after the jump)
- a stack `t gone` → `r old.txt` keeps a label that no `:` block has and a file that is not among the tabs: `t gone;r old.txt`
