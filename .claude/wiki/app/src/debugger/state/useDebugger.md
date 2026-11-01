# src/debugger/state/useDebugger.ts

State hook of the debugger window. Implements every `DebuggerActions` member ([types.md](types.md)). UI actions are real; run/stepping delegates to `demoEngine` ([demo.md](demo.md)).

## Constants
- `LAYOUT_KEY = 'sed-debugger:layout'` (localStorage key).
- `ZONES: ZoneId[] = ['script','input','debugger','steps']`.
- `playDelay: Record<Speed, ms>` = `slow 1200`, `medium 600`, `fast 200`.
- `newId = () => crypto.randomUUID()`.

## Private functions
- `loadLayout(): Layout | null` — parses `localStorage[LAYOUT_KEY]`; valid only if the flattened sorted column zones equal `ZONES`, `widths.length === columns.length`, and every zone has numeric `heights[z]` and boolean `collapsed[z]`. Any exception or mismatch → `null`.
- `storageWorks()` — writes/removes `${LAYOUT_KEY}:test`; `false` if it throws.
- `initialState()` — `emptyState` ([initial.md](initial.md)) with `layout = loadLayout() ?? emptyState.layout`, `recipes` from [recipes.md](recipes.md), `notices = storageWorks() ? [] : [{ id: 'noStorage', code: 'noStorage' }]`.
- `withNotice(s, code, detail?)` — removes existing notices with the same code and appends a new one (new uuid) → same message never duplicates, it moves to the end.
- `markStale(s)` — if `s.run` exists, adds `stale` notice; else unchanged.
- `download(name, text)` — creates a `text/plain` Blob URL, clicks a temporary `<a download>`, revokes URL.

## `useDebugger(): { state, actions }`
- `useState(initialState)`; `latest` ref mirrors state (for side-effect actions that must not run inside a state updater).
- `actions` built once (`useMemo(..., [])`), all via functional `setState`.

| Action | Behavior |
|---|---|
| `run` | `demoEngine.run` |
| `restart` / `stepBack` / `step` / `jumpToStep(n)` | `demoEngine.goTo` to 1 / current−1 / current+1 / n (clamped there) |
| `skipCycle`, `runToBreakpoint` | `demoEngine.skipCycle`, `demoEngine.toBreakpoint` |
| `togglePlay` | flips `playing` only when `run` exists |
| `setSpeed` | patch |
| `toggleBreakpoint(line)` | add/remove line in `breakpoints` |
| `setScript`, `setInput`, `setOption`, `setEncoding` | update + `markStale` |
| `setScriptMode`, `setInputMode`, `setOutputMode` | patch |
| `insertRecipe(id)` | if found: `script = recipe.script`, `scriptMode = 'text'`, `markStale`, notice `recipeInserted` |
| `saveScript` | title = first line of script trimmed; empty → no-op; else append `{id, title, script}` to `library` + notice `scriptSaved` (in-memory only) |
| `loadScript(id)` | if found: set script, `scriptMode = 'text'`, `markStale` |
| `removeScript(id)` | filter `library` |
| `addFiles(files)` | appends `{id, name, size}` per `File` (contents not read) |
| `removeFile(id)` | filter `files` |
| `saveOutput` | if run: appends virtual file `vystup.txt` with byte size of `fullOutput` + notice `outputSaved` |
| `downloadOutput` | reads `latest.current.run`; downloads `vystup.txt` with `fullOutput` |
| `toggleZone`, `moveZone`, `resizeColumns`, `resizeZones` | layout updates (`moveZone` from [../logic/model.md](../logic/model.md); `resizeZones` merges partial heights) |
| `toggleOptions` | flips `optionsCollapsed` |
| `dismissNotice(id)` | removes notice |


## Effects
- Playback: while `playing`, `setInterval(demoEngine.playTick, playDelay[speed])`; restarts on `playing`/`speed` change.
- Persistence: on every `layout` change writes `localStorage[LAYOUT_KEY] = JSON.stringify(layout)`; write errors ignored (the `noStorage` notice already warns).

Used by [../../App.md](../../App.md).
