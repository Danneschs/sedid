// Contract between the UI and the debugger logic.
// The logic fills DebuggerState with data (no finished sentences, the UI composes texts from cs.ts)
// and handles DebuggerActions. The UI only derives from the data how to show it.
import type { HTMLAttributes } from 'react'
import type { StepTag } from '../components/Timeline'
import type { cs } from '../cs'
import type { Command } from './commands'

/** sed option (flag) key. */
export type OptionKey = keyof typeof cs.optionLabels
/** How input characters are read. */
export type Encoding = keyof typeof cs.encodings
/** Playback speed. */
export type Speed = keyof typeof cs.speeds
/** How the script is written (Script zone tab). */
export type ScriptMode = keyof typeof cs.scriptModes
/** Input source (Input zone tab). */
export type InputMode = keyof typeof cs.inputModes
/** Output range: up to the current step, or all of it. */
export type OutputMode = keyof typeof cs.outputModes
/** Zone of the debugger window. */
export type ZoneId = keyof typeof cs.zones
/** Kind of address of a puzzle piece. */
export type AddressKind = keyof typeof cs.puzzle.addressKinds
/** Code of a notice; its text is cs.notices.text[code]. */
export type NoticeCode = keyof typeof cs.notices.text

/** sed options: flags and character encoding. */
export type Options = { flags: Record<OptionKey, boolean>; encoding: Encoding }

/** What happened in a step. */
export type StepEvent =
  | { kind: 'read'; line: number }
  /** code = the command including its address, as in the program, e.g. "1!G". */
  | { kind: 'command'; command: Command; code: string; skipped: boolean }
  | { kind: 'endCycle' }

/** One step of the trace, as listed in the timeline. */
export type TraceStep = { n: number; event: StepEvent; tags: StepTag[] }
/** Steps of one sed cycle. */
export type TraceCycle = { n: number; steps: TraceStep[] }

/** sed state after one step of the trace. */
export type Snapshot = {
  /** Step number from 1 (1 = first step of the run). */
  step: number
  cycle: number
  /** Input line sed is processing. */
  line: number
  /** Program line executed in this step (highlighted in Program). */
  programLine?: number
  event: StepEvent
  pattern: string
  hold: string
  patternChanged: boolean
  holdChanged: boolean
  /** Output before this step and output added by this step. */
  outputBefore: string
  outputFresh: string
}

/** Result of a run. */
export type Run = {
  /** Program as sed parsed it, by lines. */
  program: string[]
  total: number
  /** Only a window of steps around the current one; steps outside it are counted in hiddenBefore and hiddenAfter. */
  cycles: TraceCycle[]
  hiddenBefore: number
  hiddenAfter: number
  current: Snapshot
  fullOutput: string
}

/** Message under the toolbar. Its text is cs.notices.text[code], detail is appended to it. */
export type Notice = { id: string; code: NoticeCode; detail?: string }

/** Error from sed; message is sed's text as sed printed it. */
export type ScriptError = { line: number; message: string }

/** Built-in script recipe. */
export type Recipe = { id: string; title: string; script: string }
/** Script saved by the user in the library. */
export type SavedScript = { id: string; title: string; script: string }
/** Virtual input file: name and size in bytes. */
export type VirtualFile = { id: string; name: string; size: number }

/** Puzzle piece. The "{" command is a block and has children. */
export type PuzzleNode = {
  id: string
  command: Command
  addressKind: AddressKind
  /** Address as written into the script, e.g. "1!" or "/^#/". Not used when addressKind is 'all'. */
  address: string
  /** Parameters in the order of cs.argLabels[command]. */
  args: string[]
  children?: PuzzleNode[]
}

/** Puzzle window state: open, piece tree and selected piece. */
export type PuzzleState = { open: boolean; nodes: PuzzleNode[]; selectedId: string | null }

/** Where a piece is dragged from: the palette (new piece) or the canvas (move). */
export type PieceSource = { from: 'palette'; command: Command } | { from: 'canvas'; id: string }

/** Where a piece lands: into the parent's list (null = canvas, otherwise block id) at position index. */
export type DropTarget = { parentId: string | null; index: number }

/** Where a dragged zone is dropped relative to another zone: above it, below it, or into a new column left or right. */
export type ZoneSide = 'before' | 'after' | 'left' | 'right'

/** Window layout. Purely a UI concern; remembered in the browser. */
export type Layout = {
  /** Columns left to right, each with zones top to bottom. */
  columns: ZoneId[][]
  /** Relative column widths (fr), same order as columns. */
  widths: number[]
  /** Relative zone heights within a column (flex-grow). */
  heights: Record<ZoneId, number>
  collapsed: Record<ZoneId, boolean>
}

/** Everything the debugger window shows. */
export type DebuggerState = {
  script: string
  input: string
  scriptMode: ScriptMode
  inputMode: InputMode
  outputMode: OutputMode
  options: Options
  speed: Speed
  playing: boolean
  /** Program line numbers with a breakpoint. */
  breakpoints: number[]
  /** null = nothing has run yet. */
  run: Run | null
  scriptError: ScriptError | null
  notices: Notice[]
  layout: Layout
  optionsCollapsed: boolean
  recipes: Recipe[]
  library: SavedScript[]
  files: VirtualFile[]
  puzzle: PuzzleState
  aboutOpen: boolean
}

/** Everything the user can do in the debugger window. */
export type DebuggerActions = {
  // Run and stepping
  run: () => void
  restart: () => void
  stepBack: () => void
  step: () => void
  skipCycle: () => void
  runToBreakpoint: () => void
  togglePlay: () => void
  setSpeed: (speed: Speed) => void
  jumpToStep: (step: number) => void
  toggleBreakpoint: (line: number) => void

  // Input
  setScript: (text: string) => void
  setInput: (text: string) => void
  setScriptMode: (mode: ScriptMode) => void
  setInputMode: (mode: InputMode) => void
  setOption: (key: OptionKey, on: boolean) => void
  setEncoding: (encoding: Encoding) => void
  insertRecipe: (id: string) => void
  /** Saves the current script to the library; the logic derives the title (e.g. from the first line). */
  saveScript: () => void
  loadScript: (id: string) => void
  removeScript: (id: string) => void
  addFiles: (files: File[]) => void
  removeFile: (id: string) => void

  // Output
  setOutputMode: (mode: OutputMode) => void
  saveOutput: () => void
  downloadOutput: () => void

  // UI
  toggleZone: (zone: ZoneId) => void
  moveZone: (zone: ZoneId, target: ZoneId, side: ZoneSide) => void
  resizeColumns: (widths: number[]) => void
  resizeZones: (heights: Partial<Record<ZoneId, number>>) => void
  toggleOptions: () => void
  dismissNotice: (id: string) => void
  share: () => void
  showAbout: () => void
  closeAbout: () => void

  // Puzzle
  openPuzzle: () => void
  closePuzzle: () => void
  /** Click in the palette: inserts a piece after the selected one, without a selection at the end of the canvas. */
  addPiece: (command: Command) => void
  /** Drop of a dragged piece. The logic checks that a block can't be inserted into itself. */
  dropPiece: (source: PieceSource, target: DropTarget) => void
  /** null = clear the selection. */
  selectPiece: (id: string | null) => void
  setPieceAddress: (id: string, kind: AddressKind, address: string) => void
  setPieceArg: (id: string, index: number, value: string) => void
  movePiece: (id: string, direction: -1 | 1) => void
  duplicatePiece: (id: string) => void
  removePiece: (id: string) => void
}

/** Props of every part of the debugger UI. */
export type ViewProps = { state: DebuggerState; actions: DebuggerActions }

/** Zone props: additionally the drag handlers of its header (supplied by DebuggerView). */
export type ZoneProps = ViewProps & { headProps?: HTMLAttributes<HTMLElement> }
