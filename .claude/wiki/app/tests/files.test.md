# tests/files.test.ts

Vitest tests for [files](../src/debugger/files.md). Cases:

- nameError accepts a free name and the file's own name; refuses ` ` (`empty`), `x/y` and `..` (`slash`), another file's name (`taken`)
- newFileName: `soubor1.txt` with no files, `soubor2.txt` when `soubor1.txt` exists
- readFiles: a file exactly at the limit is read, a larger one is refused as tooLarge, a rejected read as unreadable, a text equal to a refusal code (`tooLarge`) is still a text; order of the list kept
- mergeFiles: a file sed changed takes sed's text, a file sed left alone keeps the tab's edited text, a new file is appended, tab order kept
