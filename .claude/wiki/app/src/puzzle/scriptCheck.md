# src/puzzle/scriptCheck.ts

Checks the puzzle's script with the real sed (sed-wasm, [../shared/sed/runSed.md](../shared/sed/runSed.md)) before it is tried. Used by [../pages/PuzzleModal.md](../pages/PuzzleModal.md). Tests: [../../tests/scriptCheck.test.md](../../tests/scriptCheck.test.md).

## Exports
- `checkScript(script: string): Promise<string | null>` — `null` for `""` without running sed. Otherwise `runSed([script], [])`: no file arguments and an empty stdin, so sed only parses the script (no line runs; `e` and `w` do nothing outside the throwaway sed instance). Returns `null` when the exit status is 0, else sed's stderr trimmed (e.g. `sed: -e expression #1, char 8: Unmatched ( or \(`, `sed: can't find label for jump to `nikde'`), or `null` if stderr is empty. Rejects when sed-wasm cannot be loaded. sed runs on the main thread: a pathological regex (e.g. nested `\{200\}`) blocks the page for about 2 s per check (marked `shortcut:` in the code). A status other than 0 also covers I/O errors (`w /nope/x`: "couldn't open file"), shown like a refusal, as in the debugger.
- `useScriptCheck(script: string): string | null` — React hook: state `error`, set `CHECK_DELAY_MS` after the last change of `script` (the timer restarts on each change) to `checkScript`'s answer. The last error stays shown until the next check answers; an answer for an older script is dropped (effect cleanup); a rejected check sets `null`. Returns `null` at once for an empty script (all blocks removed, or the modal reopened: `PuzzleModal` clears `script` on close), before the check answers.

## Private
- `CHECK_DELAY_MS = 300` — wait after the last change, so dragging blocks does not start a sed run per event.
