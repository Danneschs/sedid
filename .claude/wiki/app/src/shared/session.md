# src/shared/session.ts

The debugger's work outside the page, the UI language and the color scheme: kept in localStorage between visits and passed on by a share link. Shared because [DebuggerPage](../pages/DebuggerPage.md) (debugger), [ShareModal](../pages/ShareModal.md) (share), [PuzzleModal](../pages/PuzzleModal.md) (`puzzleLink`), [Grid](../Grid.md) (`isPuzzleLink`, `readPuzzleLink`) [lang](lang.md) / [LangProvider](LangProvider.md) and [colorScheme](colorScheme.md) (whole app) use it. Tests: [session.test](../../tests/session.test.md).

| Export | Behavior |
|---|---|
| `loadFiles(): SedFile[] \| null` | tabs saved under `sed-id:files`; `null` when nothing is saved, the JSON does not parse, it is not a valid tab list, or storage is refused. An empty array is returned as is. |
| `saveFiles(files): void` | writes `JSON.stringify(files)` to `sed-id:files` |
| `loadCommand(): string` | value of `sed-id:command`; `""` when missing or storage is refused |
| `saveCommand(command): void` | writes `sed-id:command` |
| `loadLog(): TerminalEntry[] \| "tooLarge"` | terminal entries saved under `sed-id:log`; `"tooLarge"` when saveLog left the log out; `[]` when nothing is saved, the JSON does not parse, it is not a valid log (private `isLog`, below) or storage is refused |
| `saveLog(log): void` | writes `JSON.stringify(log)` to `sed-id:log`; a log whose JSON is longer than `LINK_LIMIT` (could never go into a link) is written as `"tooLarge"` instead, so it does not crowd the tabs out of storage; when the write is refused (quota full) the key is removed, so no stale log is shared |
| `loadLang(): string \| null` | value of `sed-id:lang`, unchecked (validated by `isLang` in [lang](lang.md)); `null` when missing or storage is refused |
| `saveLang(lang: string): void` | writes `sed-id:lang` |
| `saveScheme(scheme: string): void` | writes `sed-id:theme` (read back only by the inline script in [index.html](../../index.md), before the first paint) |
| `loadTourSeen(): boolean` | whether `sed-id:tour` is set: the app tour was started or turned down, so [useTour](../tour/useTour.md) does not offer it again; `false` when storage is refused |
| `saveTourSeen(): void` | writes `seen` to `sed-id:tour` |
| `LINK_LIMIT_MB` | `1`: most data a share link may carry, in MB (×1024×1024 bytes) of the JSON before compression; protects against links that unpack into huge data |
| `type SharedLink` | `DebuggerState \| "tooLarge" \| null`: a link's state, over the limit, or no/broken/invalid link |
| `hashSearch(hash): string` | the route query of a page hash, parsed by react-router's `parsePath` as `HashRouter` does: `#/debugger?s=abc` → `?s=abc`, `#/guide/prirucka/prikazy?s=abc#cmd-s` → `?s=abc`; `""` without a query. For code outside the router ([main](../main.md)) |
| `isShareLink(search): boolean` | `search` (a route query) starts with `?s=` (no decoding) |
| `shareLink(state: DebuggerState, appUrl): Promise<string \| null>` | `appUrl` = origin + path of the page, without the hash. `null` when the JSON's UTF-8 bytes pass `LINK_LIMIT_MB`; else `` `${appUrl}#/debugger?s=${data}` `` (the whole route in the hash, so the data never reaches a server), `data` = `JSON.stringify({ command, files: [name1, text1, name2, text2, …], log })` (`log` absent from the JSON when `undefined`) as UTF-8, compressed with `CompressionStream("deflate-raw")`, base64url (`+`→`-`, `/`→`_`, no `=` padding) |
| `puzzleLink(command: string, appUrl): Promise<string \| null>` | link that opens the debugger with the puzzle over it, the command turned into blocks: `` `${appUrl}#/debugger?p=${data}` ``, `data` = the command as UTF-8, `deflate-raw`, base64url (same `pack` as the share link); `null` past `LINK_LIMIT_MB`. The data stays in the hash |
| `isPuzzleLink(search): boolean` | `search` starts with `?p=`; no decoding |
| `readPuzzleLink(search): Promise<string \| null>` | the command a `?p=` query carries; `null` for another query, broken base64/deflate, or data past the limit (no distinction) |
| `readShareLink(search): Promise<SharedLink>` | for a share link: base64url → `DecompressionStream("deflate-raw")` read chunk by chunk (private `inflate`), stopped and `"tooLarge"` as soon as the unpacked bytes pass `LINK_LIMIT_MB` → JSON → `{ command, files }` plus `log` when the link has one; reads the format of `shareLink` and the older one, a list `[command, name1, text1, …]` (no log); `null` for other queries, broken base64/deflate/JSON, a `command` that is not a string, `files` that are not a list of name/text pairs or not a valid tab list, or a `log` that is not a valid log |
| `openShareLink(search): Promise<void>` | called by [main](../main.md) before the first render: decodes the link with `readShareLink` and keeps the `SharedLink` with its query in the module variable `opened` |
| `sharedLink(search): SharedLink` | synchronous: what `openShareLink` decoded, only when `search` is the query it came from (after the query is cleared, or on a later visit to `/debugger`, `null`) |

- Private: `PUZZLE_PREFIX = "?p="` (next to `LINK_PREFIX = "?s="`); `pack(text)` (UTF-8 → limit check → deflate-raw → base64url; `null` past the limit) and `unpack(data)` (base64url → inflate; `null` past the limit, throws on data that is not base64url deflate). `shareLink`/`puzzleLink` use `pack`, `readShareLink`/`readPuzzleLink` use `unpack`.
- Valid tab list (private `isFiles`): an array of `{ name: string, text: string }`; names not blank after trim, without `/`, not `.` or `..`, no name twice (the rules of [nameError](../debugger/files.md)). Used for both storage and links, which are untrusted input.
- Valid log (private `isLog`): an array of entries with string `command` and `output`; optional string `error` and `failed`, `refusal` one of `SHELL_ERRORS` ([shell](sed/shell.md)), `notice` = `{ kind: "limit" | "tooLarge" | "noInput", steps: number }`, `shell` `true`; `stepping` must be absent (a stepped entry is not shared: the link runs that command again). Used for storage and links, which are untrusted input.
- Storage errors: reads, writes and removals go through private `read`/`write`/`remove`, which catch every exception (storage refused, quota full); nothing is reported. `write` returns `false` when refused (used by `saveLog`); the exported `save*` functions return nothing.
- `DebuggerState` = `{ command, files, log? }` from [routes](../routes.md); `routes.debugger` gives the link's path.

Side effects: `localStorage` keys `sed-id:files` (JSON array of `SedFile`), `sed-id:command` (plain string), `sed-id:log` (JSON array of `TerminalEntry`: the entries before the command), `sed-id:lang` (`cs` or `en`), `sed-id:theme` (`light` or `dark`) and `sed-id:tour` (`seen`). The tabs of the first visit are not here: they are `startFiles` of the current language's texts ([../cs.md](../cs.md)).
