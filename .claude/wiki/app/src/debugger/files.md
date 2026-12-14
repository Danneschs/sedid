# src/debugger/files.ts

Functions for the debugger's virtual files (the tabs of [FileTabs](components/FileTabs.md)). The pure ones are used by [useDebugger](useDebugger.md), `loadFiles`/`saveFiles` by [DebuggerPage](../pages/DebuggerPage.md). Tests: [files.test](../../tests/files.test.md).

| Function | Behavior |
|---|---|
| `nameError(files, name, next): FileNameError \| null` | `"empty"` = blank after trim, `"slash"` = contains `/` or is `.` / `..`, `"taken"` = another file is named `next` (renaming to its own name is fine), else `null`. Texts in `cs.files.errors`. |
| `newFileName(files): string` | first free `souborN.txt`, N from 1 |
| `mergeFiles(tabs, before, after): SedFile[]` | the tabs after a run: files of `after` whose text differs from `before` (changed by `-i`, `w`, or new) replace the tab of the same name or are appended; tab order kept; files sed did not change keep the tab's current text, so edits made while sed ran survive |
| `loadFiles(): SedFile[] \| null` | the tabs saved by `saveFiles`; `null` when nothing is saved, the stored JSON does not parse or is not an array of `{ name: string, text: string }`, or reading throws (storage refused). An empty array is returned as is. |
| `saveFiles(files): void` | writes `JSON.stringify(files)`; any exception (storage refused, quota full) is swallowed, nothing is reported |

Side effects: browser `localStorage`, key `sed-id:files` (module constant `STORAGE_KEY`), value = JSON array of `SedFile`.
