# tests/fromScript.test.ts

Vitest tests for [blocksFromScript](../src/puzzle/fromScript.md). Helper `rebuild(script)`: `sedBlocks.setLanguage("cs")`, loads `blocksFromScript(script)` into a headless `Blockly.Workspace`, returns the block types (ordered, without `sed_`) and the script the blocks build again (`sedBlocks.script`, [SedBlocks](../src/puzzle/SedBlocks.md)). Cases:

- commands become their blocks: `s/a\/b/c/2g;y/ab/xy/;p` → `s`, `y`, `p`, script `s/a\/b/c/g2;y/ab/xy/;p`; `:a;N;ta;b;T x` → `:a;N;t a;b;T x`; `1h;3q5;l 4;$=;v 4.2` → `1{h};3{q 5};l 4;${=};v 4.2`; `2a  konec` / `i\` + `nový` / `r vstup.txt` / `w out.txt` / `e` / `# pozn.` → `2{a konec\n};i nový\nr vstup.txt\nw out.txt\ne\n# pozn.`
- addresses become address blocks around the command or the braces: `2,4{s/^/> /;p}` → `range`, `s`, `p`, same script; `/pes/p;$!N` → `pattern`, `p`, `last`, `N`; `{p};\|a/b|d` → `{p};/a\/b/{d}`
- a negated address (`!`) becomes an address block with the except box ticked: `1!G;$ !d;/kočka/!{p};2,$!s/a/b/` → `1!{G};$!{d};/kočka/!{p};2,$!{s/a/b/}`
- what blocks cannot express stays custom code as written, each on its own line: `0~3p`, `/x/I,+2l 5`, `s/a/b/w out`, `s/a/b/pe`, `$a\` with continued lines; `2 ~ 3 s/a/;/`, `/a/,/b/I d`, `2,+ 1s/a/;/` (blanks in the address, a `;` in the command does not cut it)
- `#n` at the very start is left out (`#n\np` → `p`, `#n` → no blocks), with more text it stays a comment (`#nop` → `# nop`, `#n;p` → `# n;p`); ` #n` and a second `#n` line are comments
- flags of a pattern address: `/x/Id;/x/M{p};\,a/b,Ip;/x/MI!p` → `/x/I{d};/x/M{p};/a\/b/I{p};/x/IM!{p}`; blanks and repeated flags `/x/ I s/x/a;b/i;/x/I M!d;/x/IIp` → `/x/I{s/x/a;b/i};/x/IM!{d};/x/I{p}`
- text of `e`: continued with `\` → `raw` with both lines, ended by `\\` → `raw` and the next line is its own command, `e\` + `echo b` → `e echo b`, `e\` + an empty line → `raw`, `e` alone → `e`
- a text of `a` ending with `\\` ends there: `1{a x\\⏎};p` → `line`, `raw`, `p`; `a\\⏎p` → `raw`, `p`
- a label ends at `#`: `ba#x\np;:a#y` → `b a;# x\np;:a;# y`; `t#x`, `Ta# y`, `v4.2#z`
- `!s/a;b/X/` (`!` without an address) and `v 4,2` stay `raw`, whole
- ` ;\n` → no blocks

`tricky scripts keep their meaning` (`it.each`, helper `outputs(script, input)`: [record](../src/shared/sed/record.md) of the script and of its rebuilt script with the options from `parseCommand` on `a/b c`, `x a`, `ab]/` gives the same output and stderr): a `/` in brackets does not end the regex (`s/[^/]*$//`, `s/.*[/]//`, `s/[[:alpha:]/]/Z/g`, `s/[]/]/Z/`, `/[/]/d`); blanks between s flags (`s/a/b/g p`, `s/a/b/ g`, `s/a/b/ 2`); the empty regex address (`/x/p;//d`); `#n` at the very start (`#n`, `#nfoo`, `#n;p`) and elsewhere (` #n`, `p\n#n`, a second `#n` line, `{#n`); addresses with flags (`/X/Id`, `/X/ I !d`, `/x/I M s/x/a;b/`, `\,A/B,Id`, `$!N;/^X/M!d`, `/X/I,/B/ I d`) and `2 ~ 2 s/./;/`; the text of `e` (continued, ended by `\\` in braces, `e\`, alone); labels ending at `#`; blanks and newlines at the end of a text or a label (`1a foo  `, `1a x\ `, `1e echo a\ `, `1a\⏎`, `1e\⏎`, `ba\r;p;:a\r`); `!` without an address (`!s/a;b/X/`, `!e echo hi;p`); a text starting with a backslash (`a\\foo`, `a\` + `\\x`); `\&` with `&` as the delimiter (`s&a&[\&]&`); negated addresses (`1!G;h;$!d`, `$!N;P;D`, `/a/!d`, `2,3!s/./X/`). Plus `1 , 3{p;p}` → `range`, `p`, `p` (blanks around the comma).

`guide examples through the puzzle` (`it.each`): every guide example of both languages (lessons and reference) goes through `parseCommand` ([sedCommand](../src/puzzle/sedCommand.md)), `rebuild` and `shellCommand(script, options)` + the example file; [record](../src/shared/sed/record.md) of the original and the rebuilt command on the example input gives the same sed stderr and the same output.
