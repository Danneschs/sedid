# src/debugger/types.ts

Contract between the UI and debugger logic. Logic fills `DebuggerState` with **data** (no finished sentences — texts are composed from [../cs.md](../cs.md)) and handles `DebuggerActions`. The UI only derives how to display data. Types only, no runtime code.

## Key-derived unions (from `cs`)

| Type | = keys of |
|---|---|
| `OptionKey` | `cs.optionLabels` → `'n' \| 'E' \| 's' \| 'z' \| 'posix' \| 'i' \| 'sandbox'` |
| `Encoding` | `cs.encodings` → `'utf8' \| 'bytes'` |
| `Speed` | `cs.speeds` → `'slow' \| 'medium' \| 'fast'` |
| `ScriptMode` | `cs.scriptModes` → `'text' \| 'blocks' \| 'recipes' \| 'library'` |
| `InputMode` | `cs.inputModes` → `'text' \| 'files'` |
| `OutputMode` | `cs.outputModes` → `'toStep' \| 'all'` |
| `ZoneId` | `cs.zones` → `'script' \| 'input' \| 'debugger' \| 'steps'` |
| `AddressKind` | `cs.puzzle.addressKinds` → `'all' \| 'line' \| 'range' \| 'pattern' \| 'last'` |
| `NoticeCode` | `cs.notices.text` → `stale, noStorage, recipeInserted, scriptSaved, linkCopied, runFailed, demo, notConnected, outputSaved` |

## Data types

- `Options = { flags: Record<OptionKey, boolean>; encoding: Encoding }`
- `StepEvent` (what happened in a step):
  - `{ kind: 'read'; line: number }`
  - `{ kind: 'command'; command: Command; code: string; skipped: boolean }` — `code` = command with its address as in the program, e.g. `"1!G"`.
  - `{ kind: 'endCycle' }`
- `TraceStep = { n; event: StepEvent; tags: StepTag[] }` (`StepTag` from [../components/Timeline.md](../components/Timeline.md): `pattern | hold | output | skipped`)
- `TraceCycle = { n; steps: TraceStep[] }`
- `Snapshot` — sed state after one trace step: `step` (1-based), `cycle`, `line` (input line), `programLine?` (program line executed, highlighted in Program), `event`, `pattern`, `hold`, `patternChanged`, `holdChanged`, `outputBefore` (output before this step), `outputFresh` (output added by this step).
- `Run` — result of a run: `program: string[]` (program as sed parsed it, per line), `total`, `cycles: TraceCycle[]` (only a window of steps around the current one; steps outside are counted in `hiddenBefore`/`hiddenAfter`), `current: Snapshot`, `fullOutput`.
- `Notice = { id; code: NoticeCode; detail? }` — text is `cs.notices.text[code]`, `detail` appended.
- `ScriptError = { line; message }` — `message` is sed's own text.
- `Recipe = { id; title; script }`, `SavedScript = { id; title; script }`, `VirtualFile = { id; name; size }`.
- `PuzzleNode = { id; command: Command; addressKind; address; args: string[]; children? }` — `{` is a block with `children`; `address` is as written in the script (e.g. `"1!"`, `"/^#/"`), ignored when `addressKind === 'all'`; `args` ordered per `cs.argLabels[command]`.
- `PuzzleState = { open; nodes: PuzzleNode[]; selectedId: string | null }`
- `PieceSource = { from: 'palette'; command } | { from: 'canvas'; id }` — new piece vs move.
- `DropTarget = { parentId: string | null; index }` — `null` = canvas root, else block id.
- `ZoneSide = 'before' | 'after' | 'left' | 'right'` — above / below target, or new column left / right.
- `Layout` (UI-only, persisted in browser): `columns: ZoneId[][]` (left→right, zones top→bottom), `widths: number[]` (fr, same order), `heights: Record<ZoneId, number>` (flex-grow within column), `collapsed: Record<ZoneId, boolean>`.

## `DebuggerState`
`script`, `input`, `scriptMode`, `inputMode`, `outputMode`, `options`, `speed`, `playing`, `breakpoints: number[]` (program line numbers), `run: Run | null` (null = nothing ran yet), `scriptError: ScriptError | null`, `notices: Notice[]`, `layout`, `optionsCollapsed`, `recipes`, `library: SavedScript[]`, `files: VirtualFile[]`, `puzzle: PuzzleState`, `aboutOpen`.

## `DebuggerActions`

| Group | Actions |
|---|---|
| Run & stepping | `run()`, `restart()`, `stepBack()`, `step()`, `skipCycle()`, `runToBreakpoint()`, `togglePlay()`, `setSpeed(speed)`, `jumpToStep(step)`, `toggleBreakpoint(line)` |
| Input | `setScript(text)`, `setInput(text)`, `setScriptMode(mode)`, `setInputMode(mode)`, `setOption(key, on)`, `setEncoding(enc)`, `insertRecipe(id)`, `saveScript()` (logic derives title, e.g. from first line), `loadScript(id)`, `removeScript(id)`, `addFiles(files: File[])`, `removeFile(id)` |
| Output | `setOutputMode(mode)`, `saveOutput()`, `downloadOutput()` |
| UI | `toggleZone(zone)`, `moveZone(zone, target, side)`, `resizeColumns(widths)`, `resizeZones(Partial<Record<ZoneId,number>>)`, `toggleOptions()`, `dismissNotice(id)`, `share()`, `showAbout()`, `closeAbout()` |
| Puzzle | `openPuzzle()`, `closePuzzle()`, `addPiece(command)` (palette click: insert after selected, else at end), `dropPiece(source, target)` (logic must reject a block into itself), `selectPiece(id \| null)`, `setPieceAddress(id, kind, address)`, `setPieceArg(id, index, value)`, `movePiece(id, -1 \| 1)`, `duplicatePiece(id)`, `removePiece(id)` |

## Props types
- `ViewProps = { state: DebuggerState; actions: DebuggerActions }` — props of every debugger view part.
- `ZoneProps = ViewProps & { headProps?: HTMLAttributes<HTMLElement> }` — zone header drag handlers supplied by [DebuggerView.md](DebuggerView.md).

Implemented by [useDebugger.md](useDebugger.md); defaults in [initial.md](initial.md).
