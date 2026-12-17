# src/debugger/complete.ts

Tab completion in the terminal's prompt, like in a shell. Pure, no side effects. Used by [useDebugger](useDebugger.md) (`terminal.onComplete`).

`complete(line: string, fileNames: string[]): string | null` completes the last word of the line (the text after the last whitespace, possibly empty):

| Case | Result |
|---|---|
| the word contains `'` or `"` (inside a sed script) | `null` |
| it is the first word of the line | candidates = `["sed"]` |
| any later word | candidates = `fileNames` |
| no candidate starts with the word | `null` |
| exactly one match | line + rest of the match + a space |
| several matches, common start longer than the word | line + rest of the common start |
| several matches, nothing to add | `null` |

Tested by [complete.test](../../tests/complete.test.md).
