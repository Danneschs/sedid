# tests/fromScript.test.ts

Vitest tests for [blocksFromScript](../src/puzzle/fromScript.md). Helper `rebuild(script)`: `sedBlocks.setLanguage("cs")`, loads `blocksFromScript(script)` into a headless `Blockly.Workspace`, returns the block types (ordered, without `sed_`) and the script the blocks build again (`sedBlocks.script`, [SedBlocks](../src/puzzle/SedBlocks.md)). Cases:

- commands become their blocks: `s/a\/b/c/2g;y/ab/xy/;p` → `s`, `y`, `p`, script `s/a\/b/c/g2;y/ab/xy/;p`; `:a;N;ta;b;T x` → `:a;N;t a;b;T x`; `1h;3q5;l 4;$=;v 4.2` → `1{h};3{q 5};l 4;${=};v 4.2`; `2a  konec` / `i\` + `nový` / `r vstup.txt` / `w out.txt` / `e` / `# pozn.` → `2{a konec\n};i nový\nr vstup.txt\nw out.txt\ne\n# pozn.`
- addresses become address blocks around the command or the braces: `2,4{s/^/> /;p}` → `range`, `s`, `p`, same script; `/pes/p;$!N` → `pattern`, `p`, `last`, `N`; `{p};\|a/b|d` → `{p};/a\/b/{d}`
- a negated address (`!`) becomes an address block with the except box ticked: `1!G;$ !d;/kočka/!{p};2,$!s/a/b/` → `1!{G};$!{d};/kočka/!{p};2,$!{s/a/b/}`
- what blocks cannot express stays custom code as written, each on its own line: `0~3p`, `/x/I,+2l 5`, `s/a/b/w out`, `s/a/b/pe`, `$a\` with continued lines; `#n\np` → `raw`, `p`
- ` ;\n` → no blocks

`tricky scripts keep their meaning` (`it.each`, helper `outputs(script, input)`: [record](../src/shared/sed/record.md) of the script and of its rebuilt script on `a/b c`, `x a`, `ab]/` gives the same output and stderr): a `/` in brackets does not end the regex (`s/[^/]*$//`, `s/.*[/]//`, `s/[[:alpha:]/]/Z/g`, `s/[]/]/Z/`, `/[/]/d`); blanks between s flags (`s/a/b/g p`, `s/a/b/ g`, `s/a/b/ 2`); the empty regex address (`/x/p;//d`); `#n` with more text on the first line (`#nfoo`, `#n p`); a text starting with a backslash (`a\\foo`, `a\` + `\\x`); `\&` with `&` as the delimiter (`s&a&[\&]&`); negated addresses (`1!G;h;$!d`, `$!N;P;D`, `/a/!d`, `2,3!s/./X/`). Plus `1 , 3{p;p}` → `range`, `p`, `p` (blanks around the comma).

`guide examples through the puzzle` (`it.each`): every guide example of both languages (lessons and reference) goes through `parseCommand` ([sedCommand](../src/puzzle/sedCommand.md)), `rebuild` and `shellCommand(script, options)` + the example file; [record](../src/shared/sed/record.md) of the original and the rebuilt command on the example input gives the same sed stderr and the same output.
