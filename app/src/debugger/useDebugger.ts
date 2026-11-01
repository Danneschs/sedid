import { useEffect, useMemo, useRef, useState } from 'react'
import { demoEngine } from './demo'
import { emptyState } from './initial'
import { cloneNode, insertNode, locate, moveNode, moveZone, removeNode, shiftNode, toScript, updateNode } from './model'
import { recipes } from './recipes'
import type { DebuggerActions, DebuggerState, Layout, NoticeCode, PuzzleNode, Speed, ZoneId } from './types'

const LAYOUT_KEY = 'sed-debugger:layout'
const ZONES: ZoneId[] = ['script', 'input', 'debugger', 'steps']
const playDelay: Record<Speed, number> = { slow: 1200, medium: 600, fast: 200 }

const newId = () => crypto.randomUUID()

/** Layout from the browser, only if it matches the current zones (the saved one may be old or corrupted). */
function loadLayout(): Layout | null {
  try {
    const saved = JSON.parse(localStorage.getItem(LAYOUT_KEY) ?? 'null') as Layout | null
    const zones = saved?.columns?.flat().toSorted()
    const valid =
      saved &&
      JSON.stringify(zones) === JSON.stringify(ZONES.toSorted()) &&
      saved.widths?.length === saved.columns.length &&
      ZONES.every(z => typeof saved.heights?.[z] === 'number' && typeof saved.collapsed?.[z] === 'boolean')
    return valid ? saved : null
  } catch {
    return null
  }
}

function storageWorks() {
  try {
    localStorage.setItem(`${LAYOUT_KEY}:test`, '1')
    localStorage.removeItem(`${LAYOUT_KEY}:test`)
    return true
  } catch {
    return false
  }
}

function initialState(): DebuggerState {
  return {
    ...emptyState,
    layout: loadLayout() ?? emptyState.layout,
    recipes,
    notices: storageWorks() ? [] : [{ id: 'noStorage', code: 'noStorage' }],
  }
}

/** Adds a notice; the same notice is not repeated, it just moves to the end. */
function withNotice(s: DebuggerState, code: NoticeCode, detail?: string): DebuggerState {
  return { ...s, notices: [...s.notices.filter(n => n.code !== code), { id: newId(), code, detail }] }
}

/** After the script or input changes, the steps no longer match; say so instead of letting them go stale silently. */
const markStale = (s: DebuggerState) => (s.run ? withNotice(s, 'stale') : s)

/** New pieces; the script text is rewritten from them right away so it is always visible. */
function withPieces(s: DebuggerState, nodes: PuzzleNode[], selectedId = s.puzzle.selectedId): DebuggerState {
  return markStale({ ...s, script: toScript(nodes), puzzle: { ...s.puzzle, nodes, selectedId } })
}

/**
 * Debugger UI state. UI actions (tabs, options, layout, puzzle, files) work;
 * run and stepping are handled by demoEngine for now (a demo run instead of sed).
 */
export function useDebugger(): { state: DebuggerState; actions: DebuggerActions } {
  const [state, setState] = useState(initialState)
  // Current state for actions with a side effect (download) that must not run inside an updater
  const latest = useRef(state)
  useEffect(() => {
    latest.current = state
  }, [state])

  const actions = useMemo<DebuggerActions>(() => {
    const set = setState
    const patch = (p: Partial<DebuggerState>) => setState(s => ({ ...s, ...p }))

    return {
      // Run (demo)
      run: () => set(demoEngine.run),
      restart: () => set(s => demoEngine.goTo(s, 1)),
      stepBack: () => set(s => demoEngine.goTo(s, (s.run?.current.step ?? 1) - 1)),
      step: () => set(s => demoEngine.goTo(s, (s.run?.current.step ?? 0) + 1)),
      skipCycle: () => set(demoEngine.skipCycle),
      runToBreakpoint: () => set(demoEngine.toBreakpoint),
      jumpToStep: step => set(s => demoEngine.goTo(s, step)),
      togglePlay: () => set(s => (s.run ? { ...s, playing: !s.playing } : s)),
      setSpeed: speed => patch({ speed }),
      toggleBreakpoint: line =>
        set(s => ({
          ...s,
          breakpoints: s.breakpoints.includes(line) ? s.breakpoints.filter(b => b !== line) : [...s.breakpoints, line],
        })),

      // Input
      setScript: script => set(s => markStale({ ...s, script })),
      setInput: input => set(s => markStale({ ...s, input })),
      setScriptMode: scriptMode => patch({ scriptMode }),
      setInputMode: inputMode => patch({ inputMode }),
      setOption: (key, on) => set(s => markStale({ ...s, options: { ...s.options, flags: { ...s.options.flags, [key]: on } } })),
      setEncoding: encoding => set(s => markStale({ ...s, options: { ...s.options, encoding } })),
      insertRecipe: id =>
        set(s => {
          const recipe = s.recipes.find(r => r.id === id)
          return recipe ? withNotice(markStale({ ...s, script: recipe.script, scriptMode: 'text' }), 'recipeInserted') : s
        }),
      saveScript: () =>
        set(s => {
          const title = s.script.split('\n')[0].trim()
          if (!title) return s
          return withNotice({ ...s, library: [...s.library, { id: newId(), title, script: s.script }] }, 'scriptSaved')
        }),
      loadScript: id =>
        set(s => {
          const saved = s.library.find(l => l.id === id)
          return saved ? markStale({ ...s, script: saved.script, scriptMode: 'text' }) : s
        }),
      removeScript: id => set(s => ({ ...s, library: s.library.filter(l => l.id !== id) })),
      addFiles: files =>
        set(s => ({ ...s, files: [...s.files, ...files.map(f => ({ id: newId(), name: f.name, size: f.size }))] })),
      removeFile: id => set(s => ({ ...s, files: s.files.filter(f => f.id !== id) })),

      // Output
      setOutputMode: outputMode => patch({ outputMode }),
      saveOutput: () =>
        set(s => {
          if (!s.run) return s
          const file = { id: newId(), name: 'vystup.txt', size: new Blob([s.run.fullOutput]).size }
          return withNotice({ ...s, files: [...s.files, file] }, 'outputSaved')
        }),
      downloadOutput: () => {
        const { run } = latest.current
        if (run) download('vystup.txt', run.fullOutput)
      },

      // UI
      toggleZone: zone =>
        set(s => ({ ...s, layout: { ...s.layout, collapsed: { ...s.layout.collapsed, [zone]: !s.layout.collapsed[zone] } } })),
      moveZone: (zone, target, side) => set(s => ({ ...s, layout: moveZone(s.layout, zone, target, side) })),
      resizeColumns: widths => set(s => ({ ...s, layout: { ...s.layout, widths } })),
      resizeZones: heights => set(s => ({ ...s, layout: { ...s.layout, heights: { ...s.layout.heights, ...heights } } })),
      toggleOptions: () => set(s => ({ ...s, optionsCollapsed: !s.optionsCollapsed })),
      dismissNotice: id => set(s => ({ ...s, notices: s.notices.filter(n => n.id !== id) })),
      share: () => set(s => withNotice(s, 'notConnected')),
      showAbout: () => patch({ aboutOpen: true }),
      closeAbout: () => patch({ aboutOpen: false }),

      // Puzzle
      openPuzzle: () => set(s => ({ ...s, puzzle: { ...s.puzzle, open: true } })),
      closePuzzle: () => set(s => ({ ...s, puzzle: { ...s.puzzle, open: false } })),
      selectPiece: id => set(s => ({ ...s, puzzle: { ...s.puzzle, selectedId: id } })),
      addPiece: command =>
        set(s => {
          const node: PuzzleNode = { id: newId(), command, addressKind: 'all', address: '', args: [], children: command === '{' ? [] : undefined }
          const at = locate(s.puzzle.nodes, s.puzzle.selectedId)
          const target = at ? { parentId: at.parentId, index: at.index + 1 } : { parentId: null, index: s.puzzle.nodes.length }
          return withPieces(s, insertNode(s.puzzle.nodes, target, node), node.id)
        }),
      dropPiece: (source, target) =>
        set(s => {
          if (source.from === 'canvas') return withPieces(s, moveNode(s.puzzle.nodes, source.id, target), source.id)
          const node: PuzzleNode = {
            id: newId(),
            command: source.command,
            addressKind: 'all',
            address: '',
            args: [],
            children: source.command === '{' ? [] : undefined,
          }
          return withPieces(s, insertNode(s.puzzle.nodes, target, node), node.id)
        }),
      setPieceAddress: (id, addressKind, address) =>
        set(s =>
          withPieces(
            s,
            updateNode(s.puzzle.nodes, id, n => ({
              ...n,
              addressKind,
              // The address is kept consistent with the kind: "All" has none, "Last" is $
              address: addressKind === 'all' ? '' : addressKind === 'last' && !address ? '$' : address,
            })),
          ),
        ),
      setPieceArg: (id, index, value) =>
        set(s =>
          withPieces(
            s,
            updateNode(s.puzzle.nodes, id, n => ({
              ...n,
              args: Array.from({ length: Math.max(n.args.length, index + 1) }, (_, i) => (i === index ? value : (n.args[i] ?? ''))),
            })),
          ),
        ),
      movePiece: (id, direction) => set(s => withPieces(s, shiftNode(s.puzzle.nodes, id, direction))),
      duplicatePiece: id =>
        set(s => {
          const at = locate(s.puzzle.nodes, id)
          if (!at) return s
          const copy = cloneNode(at.node, newId)
          return withPieces(s, insertNode(s.puzzle.nodes, { parentId: at.parentId, index: at.index + 1 }, copy), copy.id)
        }),
      removePiece: id =>
        set(s => {
          const keepSelection = s.puzzle.selectedId !== id && locate(removeNode(s.puzzle.nodes, id), s.puzzle.selectedId)
          return withPieces(s, removeNode(s.puzzle.nodes, id), keepSelection ? s.puzzle.selectedId : null)
        }),
    }
  }, [])

  // Playback: one step at the chosen speed until demoEngine stops
  useEffect(() => {
    if (!state.playing) return
    const timer = setInterval(() => setState(demoEngine.playTick), playDelay[state.speed])
    return () => clearInterval(timer)
  }, [state.playing, state.speed])

  // The layout is remembered in the browser
  useEffect(() => {
    try {
      localStorage.setItem(LAYOUT_KEY, JSON.stringify(state.layout))
    } catch {
      // without storage the app keeps working, the noStorage notice shows a warning
    }
  }, [state.layout])

  return { state, actions }
}

function download(name: string, text: string) {
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' }))
  const link = Object.assign(document.createElement('a'), { href: url, download: name })
  link.click()
  URL.revokeObjectURL(url)
}
