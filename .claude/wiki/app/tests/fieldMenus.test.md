# tests/fieldMenus.test.ts

Vitest tests for [fieldMenus](../src/puzzle/fieldMenus.md). Cases:

- parseFlags: `gI2x` → flags `g i`, nth `2` (I folded, unknown dropped); `0p` → flags `p`, nth `""`; of an address `MgI2I` and `im` → flags `I M`, nth `""`
- formatFlags: `["p","g","p"]` + `02` → `gp2`; nothing + `0` → `""`; flags of `Mge3` + `3` → `gme3`; `p e` → `ep` (e first); `M I` → `IM`
- menuOptions: `a b a ""` → `a`, `b` once each; a current value missing from the list (`gone`) is appended
