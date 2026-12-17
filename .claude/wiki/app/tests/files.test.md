# tests/files.test.ts

Vitest tests for [files](../src/debugger/files.md). Cases:

- nameError accepts a free name and the file's own name; refuses ` ` (`empty`), `x/y` and `..` (`slash`), another file's name (`taken`)
- newFileName: `soubor1.txt` with no files, `soubor2.txt` when `soubor1.txt` exists
- mergeFiles: a file sed changed takes sed's text, a file sed left alone keeps the tab's edited text, a new file is appended, tab order kept
