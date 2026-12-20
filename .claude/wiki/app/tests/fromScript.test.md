# tests/fromScript.test.ts

Vitest tests for [blocksFromScript](../src/puzzle/fromScript.md). Helper `rebuild(script)`: `sedBlocks.setLanguage("cs")`, loads `blocksFromScript(script)` into a headless `Blockly.Workspace`, returns the block types (ordered, without `sed_`) and the script the blocks build again (`sedBlocks.script`, [SedBlocks](../src/puzzle/SedBlocks.md)). Cases:

- commands become their blocks: `s/a\/b/c/2g;y/ab/xy/;p` → `s`, `y`, `p`, script `s/a\/b/c/g2;y/ab/xy/;p`; `:a;N;ta;b;T x` → `:a;N;t a;b;T x`; `1h;3q5;l 4;$=;v 4.2` → `1{h};3{q 5};l 4;${=};v 4.2`; `2a  konec` / `i\` + `nový` / `r vstup.txt` / `w out.txt` / `e` / `# pozn.` → `2{a konec\n};i nový\nr vstup.txt\nw out.txt\ne\n# pozn.`
- addresses become address blocks around the command or the braces: `2,4{s/^/> /;p}` → `range`, `s`, `p`, same script; `/pes/p;$!N` → `pattern`, `p`, `raw`; `{p};\|a/b|d` → `{p};/a\/b/{d}`
- what blocks cannot express stays custom code as written, each on its own line: `1!G`, `0~3p`, `/x/I,+2l 5`, `s/a/b/w out`, `s/a/b/pe`, `$a\` with continued lines; `#n\np` → `raw`, `p`
- ` ;\n` → no blocks

`guide examples through the puzzle` (`it.each`): every guide example of both languages (lessons and reference) goes through `parseCommand` ([sedCommand](../src/puzzle/sedCommand.md)), `rebuild` and `shellCommand(script, options)` + the example file; [record](../src/shared/sed/record.md) of the original and the rebuilt command on the example input gives the same sed stderr and the same output.
