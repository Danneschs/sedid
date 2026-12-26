# tests/nativeSed.test.ts

Vitest comparison of the app's sed (sed-wasm with the trace, through [record](../src/shared/sed/record.md)) with the GNU sed installed on the computer. The whole suite is skipped unless `sed --version` starts with `sed (GNU sed) 4.9`. Native sed runs in an empty temporary folder with `LC_ALL=C.UTF-8` and empty stdin.

Cases:
- `COMMANDS` (on `in.txt`, private `INPUT`): substitutions (BRE, `-E`, `\U`, `I`), `y`, address forms (`0,/re/`, `1~2`, `addr,+N`, `addr,~N`, regex ranges, `!`, `//`), pattern/hold and cycle commands, loops and jumps, `a`/`i`/`c`, `l`, `q`/`Q`, `-s`, `-z`, `-i`, `w`, and three failures (unterminated `s`, unknown label, missing input file)
- every guide example of both languages (lessons and reference) on its own input

Each case compares exit status, printed output, stderr and the files left after the run. Not covered: `e` (sed-wasm prints a placeholder), stdin input, the step limit.
