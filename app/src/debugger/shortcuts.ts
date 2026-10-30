import { useEffect } from 'react'
import type { Run, ViewProps } from './types'

/** Kam se dá krokovat. Sdílí to lišta (zakázaná tlačítka) i klávesové zkratky. */
export function stepping(run: Run | null) {
  return {
    atStart: !run || run.current.step <= 1,
    atEnd: !run || run.current.step >= run.total,
  }
}

/** Klávesové zkratky okna: F10 krok, Shift+F10 zpět, F5 běž, F9 breakpoint, Ctrl+Enter spustit. */
export function useShortcuts({ state, actions }: ViewProps) {
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      // V otevřeném okně platí jen jeho klávesy (Esc řeší <dialog>)
      if (state.puzzle.open || state.aboutOpen) return
      const { atStart, atEnd } = stepping(state.run)
      const line = state.run?.current.programLine

      // [platí pro stisk, akce, smí se teď provést]
      const bindings: [boolean, () => void, boolean][] = [
        [e.key === 'Enter' && (e.ctrlKey || e.metaKey), actions.run, true],
        [e.key === 'F10' && e.shiftKey, actions.stepBack, !atStart],
        [e.key === 'F10' && !e.shiftKey, actions.step, !atEnd],
        [e.key === 'F5', actions.runToBreakpoint, !atEnd],
        [e.key === 'F9', () => line && actions.toggleBreakpoint(line), line !== undefined],
      ]
      const hit = bindings.find(([matches]) => matches)
      if (!hit) return
      // F5 by jinak obnovil stránku, F10 v některých prohlížečích otevře menu
      e.preventDefault()
      if (hit[2]) hit[1]()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [state, actions])
}
