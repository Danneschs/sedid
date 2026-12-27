# tests/sedBlocks.test.ts

Vitest tests for [SedBlocks](../src/puzzle/SedBlocks.md) on a headless `Blockly.Workspace` (texts `cs`), loaded from serialized state as after undo, paste or duplicate. Cases:

- a stack `b end` → `:end` keeps the jump: `b end;:end` (the label block is created after the jump)
- address blocks put the address before the inner blocks in braces: line `3` around `s`+`p` → `3{s/a/b/;p}`; range `2`–`$` around `q` → `2,${q}`; pattern `a/b` around `d` → `/a\/b/{d}`; last around `:x`, then `p` → `${:x};p`; the except box: line `3` with `not` `TRUE` around `d` → `3!{d}`, pattern `""` with `not` `TRUE` → `{d}` (no address, no `!`)
- flags of a pattern: `a` with `MI` → `/a/IM{d}`, with `I` and `not` → `/a/I!{d}`, `gi2` → `/a/I{d}` (only what an address takes); an empty pattern → `{d}`
- backslashes keep the pattern valid: pattern `a\` → `/a\\/{p}`, `\/` → `/\//{p}`; s with pattern `x\\/` and replacement `y\` → `s/x\\\//y\\/`
- the range end field keeps what was typed last: `$5` → `5`, `2$` → `$`
- an empty address field leaves the address out: line `""` → `{s/a/b/;p}`; range without start → `{…}`; range without end → `2{…}`
- the label field drops what ends a label: `a b\tc;d}e#f` → `abcdef`
- a stack `t gone` → `r old.txt` keeps a label that no `:` block has and a file that is not among the tabs: `t gone;r old.txt`
