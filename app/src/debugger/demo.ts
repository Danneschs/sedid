// Demo run until real sed is connected: 1!G;h;$!d (reverse lines) on input A, B, C.
// The trace is written by hand from what GNU sed does; it only serves to demonstrate the UI.
import type { DebuggerState, Run, Snapshot, StepEvent, TraceCycle } from './types'

/** Script of the demo run. */
export const demoScript = '1!G\nh\n$!d'
/** Input of the demo run. */
export const demoInput = 'A\nB\nC'

const read = (line: number): StepEvent => ({ kind: 'read', line })
const G = (skipped: boolean): StepEvent => ({ kind: 'command', command: 'G', code: '1!G', skipped })
const h: StepEvent = { kind: 'command', command: 'h', code: 'h', skipped: false }
const d = (skipped: boolean): StepEvent => ({ kind: 'command', command: 'd', code: '$!d', skipped })

type Row = [cycle: number, programLine: number | undefined, event: StepEvent, pattern: string, hold: string, output: string]

// State after each step
const rows: Row[] = [
  [1, undefined, read(1), 'A', '', ''],
  [1, 1, G(true), 'A', '', ''],
  [1, 2, h, 'A', 'A', ''],
  [1, 3, d(false), '', 'A', ''],
  [2, undefined, read(2), 'B', 'A', ''],
  [2, 1, G(false), 'B\nA', 'A', ''],
  [2, 2, h, 'B\nA', 'B\nA', ''],
  [2, 3, d(false), '', 'B\nA', ''],
  [3, undefined, read(3), 'C', 'B\nA', ''],
  [3, 1, G(false), 'C\nB\nA', 'B\nA', ''],
  [3, 2, h, 'C\nB\nA', 'C\nB\nA', ''],
  [3, 3, d(true), 'C\nB\nA', 'C\nB\nA', ''],
  [3, undefined, { kind: 'endCycle' }, 'C\nB\nA', 'C\nB\nA', 'C\nB\nA\n'],
]

const snapshots: Snapshot[] = rows.map(([cycle, programLine, event, pattern, hold, output], i) => {
  const prev = rows[i - 1]
  return {
    step: i + 1,
    cycle,
    line: cycle,
    programLine,
    event,
    pattern,
    hold,
    patternChanged: pattern !== (prev?.[3] ?? ''),
    holdChanged: hold !== (prev?.[4] ?? ''),
    outputBefore: prev?.[5] ?? '',
    outputFresh: output.slice((prev?.[5] ?? '').length),
  }
})

const cycles: TraceCycle[] = [1, 2, 3].map(n => ({
  n,
  steps: snapshots
    .filter(s => s.cycle === n)
    .map(s => ({
      n: s.step,
      event: s.event,
      tags: [
        ...(s.event.kind === 'command' && s.event.skipped ? (['skipped'] as const) : []),
        ...(s.patternChanged ? (['pattern'] as const) : []),
        ...(s.holdChanged ? (['hold'] as const) : []),
        ...(s.outputFresh ? (['output'] as const) : []),
      ],
    })),
}))

/** Number of steps of the demo run. */
export const demoTotal = snapshots.length

/** Demo run stopped at step `step` (from 1). */
export function demoRun(step: number): Run {
  return {
    program: ['1!G', 'h', '$!d'],
    total: demoTotal,
    cycles,
    hiddenBefore: 0,
    hiddenAfter: 0,
    current: snapshots[step - 1],
    fullOutput: 'C\nB\nA\n',
  }
}

// ---------- Stepping over the demo run ----------
// shortcut: transitions between steps are computed by the demo, not by sed; this whole block is replaced once sed.wasm is connected.

const clamp = (step: number) => Math.min(Math.max(step, 1), demoTotal)

/** Next step after current whose program line has a breakpoint; otherwise the last step. */
function nextBreakpoint(current: number, breakpoints: number[]) {
  const hit = snapshots.find(s => s.step > current && s.programLine !== undefined && breakpoints.includes(s.programLine))
  return hit?.step ?? demoTotal
}

/** Stand-in for sed: run and stepping as state transformations over the demo run. */
export const demoEngine = {
  run: (s: DebuggerState): DebuggerState => ({
    ...s,
    script: demoScript,
    input: demoInput,
    scriptError: null,
    run: demoRun(1),
    playing: false,
    notices: [...s.notices.filter(n => n.code !== 'stale' && n.code !== 'demo'), { id: 'demo', code: 'demo' }],
  }),

  goTo: (s: DebuggerState, step: number): DebuggerState => (s.run ? { ...s, run: demoRun(clamp(step)) } : s),

  skipCycle: (s: DebuggerState): DebuggerState => {
    if (!s.run) return s
    const { cycle } = s.run.current
    const next = snapshots.find(x => x.cycle > cycle)
    return demoEngine.goTo(s, next?.step ?? demoTotal)
  },

  toBreakpoint: (s: DebuggerState): DebuggerState =>
    s.run ? demoEngine.goTo(s, nextBreakpoint(s.run.current.step, s.breakpoints)) : s,

  /** One playback step. Stops at a breakpoint or at the end. */
  playTick: (s: DebuggerState): DebuggerState => {
    if (!s.run || s.run.current.step >= demoTotal) return { ...s, playing: false }
    const next = s.run.current.step + 1
    const line = snapshots[next - 1].programLine
    const stop = next >= demoTotal || (line !== undefined && s.breakpoints.includes(line))
    return { ...demoEngine.goTo(s, next), playing: !stop }
  },
}
