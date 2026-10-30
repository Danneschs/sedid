// Smlouva mezi rozhraním a logikou debuggeru.
// Logika plní DebuggerState daty (žádné hotové věty, texty skládá rozhraní z cs.ts)
// a obsluhuje DebuggerActions. Rozhraní z dat odvozuje jen to, jak je ukázat.
import type { HTMLAttributes } from 'react'
import type { StepTag } from '../components/Timeline'
import type { cs } from '../cs'
import type { Command } from './commands'

export type OptionKey = keyof typeof cs.optionLabels
export type Encoding = keyof typeof cs.encodings
export type Speed = keyof typeof cs.speeds
export type ScriptMode = keyof typeof cs.scriptModes
export type InputMode = keyof typeof cs.inputModes
export type OutputMode = keyof typeof cs.outputModes
export type ZoneId = keyof typeof cs.zones
export type AddressKind = keyof typeof cs.puzzle.addressKinds
export type NoticeCode = keyof typeof cs.notices.text

export type Options = { flags: Record<OptionKey, boolean>; encoding: Encoding }

/** Co se v kroku stalo. */
export type StepEvent =
  | { kind: 'read'; line: number }
  /** code = příkaz i s adresou, jak je v programu, např. „1!G“. */
  | { kind: 'command'; command: Command; code: string; skipped: boolean }
  | { kind: 'endCycle' }

export type TraceStep = { n: number; event: StepEvent; tags: StepTag[] }
export type TraceCycle = { n: number; steps: TraceStep[] }

/** Stav sedu po jednom kroku stopy. */
export type Snapshot = {
  /** Pořadí kroku od 1 (1 = první krok běhu). */
  step: number
  cycle: number
  /** Řádek vstupu, který sed zpracovává. */
  line: number
  /** Řádek programu, který se v kroku provedl (zvýrazní se v Programu). */
  programLine?: number
  event: StepEvent
  pattern: string
  hold: string
  patternChanged: boolean
  holdChanged: boolean
  /** Výstup před tímto krokem a výstup, který přidal tento krok. */
  outputBefore: string
  outputFresh: string
}

/** Výsledek spuštění. */
export type Run = {
  /** Program, jak ho sed přečetl, po řádcích. */
  program: string[]
  total: number
  /** Jen okno kroků kolem aktuálního; kroky mimo něj jsou spočítané v hiddenBefore a hiddenAfter. */
  cycles: TraceCycle[]
  hiddenBefore: number
  hiddenAfter: number
  current: Snapshot
  fullOutput: string
}

/** Zpráva pod lištou. Text je v cs.notices.text[code], detail se připojí za něj. */
export type Notice = { id: string; code: NoticeCode; detail?: string }

/** Chyba ze sedu; message je text sedu, jak ho vypsal. */
export type ScriptError = { line: number; message: string }

export type Recipe = { id: string; title: string; script: string }
export type SavedScript = { id: string; title: string; script: string }
export type VirtualFile = { id: string; name: string; size: number }

/** Dílek skládačky. Příkaz „{“ je blok a má children. */
export type PuzzleNode = {
  id: string
  command: Command
  addressKind: AddressKind
  /** Adresa tak, jak se zapíše do skriptu, např. „1!“ nebo „/^#/“. Při addressKind 'all' se nepoužije. */
  address: string
  /** Parametry v pořadí podle cs.argLabels[command]. */
  args: string[]
  children?: PuzzleNode[]
}

export type PuzzleState = { open: boolean; nodes: PuzzleNode[]; selectedId: string | null }

/** Odkud se dílek táhne: z krabičky (nový dílek) nebo z plochy (přesun). */
export type PieceSource = { from: 'palette'; command: Command } | { from: 'canvas'; id: string }

/** Kam dílek zapadne: do seznamu rodiče (null = plocha, jinak id bloku) na pozici index. */
export type DropTarget = { parentId: string | null; index: number }

/** Kam se pustí tažená zóna vůči jiné zóně: nad ni, pod ni, nebo do nového sloupce vlevo či vpravo. */
export type ZoneSide = 'before' | 'after' | 'left' | 'right'

/** Rozložení okna. Čistě věc rozhraní; pamatuje se v prohlížeči. */
export type Layout = {
  /** Sloupce zleva doprava, v každém zóny shora dolů. */
  columns: ZoneId[][]
  /** Poměrné šířky sloupců (fr), stejné pořadí jako columns. */
  widths: number[]
  /** Poměrné výšky zón ve sloupci (flex-grow). */
  heights: Record<ZoneId, number>
  collapsed: Record<ZoneId, boolean>
}

export type DebuggerState = {
  script: string
  input: string
  scriptMode: ScriptMode
  inputMode: InputMode
  outputMode: OutputMode
  options: Options
  speed: Speed
  playing: boolean
  /** Čísla řádků programu s breakpointem. */
  breakpoints: number[]
  /** null = ještě nic neběželo. */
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

export type DebuggerActions = {
  // Běh a krokování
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

  // Zadání
  setScript: (text: string) => void
  setInput: (text: string) => void
  setScriptMode: (mode: ScriptMode) => void
  setInputMode: (mode: InputMode) => void
  setOption: (key: OptionKey, on: boolean) => void
  setEncoding: (encoding: Encoding) => void
  insertRecipe: (id: string) => void
  /** Uloží aktuální skript do knihovny; název odvodí logika (třeba z prvního řádku). */
  saveScript: () => void
  loadScript: (id: string) => void
  removeScript: (id: string) => void
  addFiles: (files: File[]) => void
  removeFile: (id: string) => void

  // Výstup
  setOutputMode: (mode: OutputMode) => void
  saveOutput: () => void
  downloadOutput: () => void

  // Rozhraní
  toggleZone: (zone: ZoneId) => void
  moveZone: (zone: ZoneId, target: ZoneId, side: ZoneSide) => void
  resizeColumns: (widths: number[]) => void
  resizeZones: (heights: Partial<Record<ZoneId, number>>) => void
  toggleOptions: () => void
  dismissNotice: (id: string) => void
  share: () => void
  showAbout: () => void
  closeAbout: () => void

  // Skládačka
  openPuzzle: () => void
  closePuzzle: () => void
  /** Klik v krabičce: vloží dílek za vybraný, bez výběru na konec plochy. */
  addPiece: (command: Command) => void
  /** Puštění taženého dílku. Logika ověří, že blok nejde vložit sám do sebe. */
  dropPiece: (source: PieceSource, target: DropTarget) => void
  /** null = zrušit výběr. */
  selectPiece: (id: string | null) => void
  setPieceAddress: (id: string, kind: AddressKind, address: string) => void
  setPieceArg: (id: string, index: number, value: string) => void
  movePiece: (id: string, direction: -1 | 1) => void
  duplicatePiece: (id: string) => void
  removePiece: (id: string) => void
}

/** Props každé části rozhraní debuggeru. */
export type ViewProps = { state: DebuggerState; actions: DebuggerActions }

/** Props zóny: navíc obsluha tažení její hlavičky (dodává DebuggerView). */
export type ZoneProps = ViewProps & { headProps?: HTMLAttributes<HTMLElement> }
