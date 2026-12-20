# src/debugger/files.ts

Functions for the debugger's virtual files (pure, except `readFiles`, which reads `File`s) (the tabs of [FileTabs](components/FileTabs.md)). Used by [useDebugger](useDebugger.md). Saving the tabs: [shared/session](../shared/session.md). Tests: [files.test](../../tests/files.test.md).

| Function | Behavior |
|---|---|
| `nameError(files, name, next): FileNameError \| null` | `"empty"` = blank after trim, `"slash"` = contains `/` or is `.` / `..`, `"taken"` = another file is named `next` (renaming to its own name is fine), else `null`. Texts in `cs.files.errors`. |
| `newFileName(files): string` | first free `souborN.txt`, N from 1 |
| `readFiles(list: File[], limit: number): Promise<{ files: SedFile[], refused: Opening["refused"] }>` | reads files opened from the computer as text (`File.text()`, in parallel, results in the order of `list`); a file over `limit` bytes is refused as `"tooLarge"` without being read, one whose read rejects as `"unreadable"`; never rejects |
| `mergeFiles(tabs, before, after): SedFile[]` | the tabs after a run: files of `after` whose text differs from `before` (changed by `-i`, `w`, or new) replace the tab of the same name or are appended; tab order kept; files sed did not change keep the tab's current text, so edits made while sed ran survive |
