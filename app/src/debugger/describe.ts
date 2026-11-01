// Turns trace data into UI texts. The only place where sentences are composed from events.
import type { Step } from '../components/Timeline'
import { cs } from '../cs'
import { commandExplain } from './commands'
import type { Snapshot, TraceStep } from './types'

/** Main sentence: the command code for the chip and what happened. */
export function heroSentence(snap: Snapshot): { code?: string; text: string } {
  const { event } = snap
  const changed = cs.hero.changed(snap.patternChanged, snap.holdChanged)
  switch (event.kind) {
    case 'read':
      return { text: cs.hero.read(event.line) }
    case 'command':
      return event.skipped
        ? { code: event.code, text: cs.hero.skipped }
        : { code: event.code, text: commandExplain(event.command) + changed }
    case 'endCycle':
      return { text: cs.hero.endCycle + changed }
  }
}

/** Timeline row. */
export function timelineStep({ n, event, tags }: TraceStep): Step {
  switch (event.kind) {
    case 'read':
      return { n, tags, label: cs.steps.read(event.line) }
    case 'command':
      return { n, tags, label: event.code, mono: true }
    case 'endCycle':
      return { n, tags, label: cs.steps.endCycle }
  }
}
