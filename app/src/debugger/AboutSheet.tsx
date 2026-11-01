import { ShortcutList } from '../components/List'
import { Sheet, SheetCard } from '../components/Sheet'
import { cs } from '../cs'
import type { ViewProps } from './types'

const t = cs.toolbar
const shortcuts: [string, string][] = [
  [t.runKey, t.run],
  [t.stepKey, t.step],
  [t.stepBackKey, t.stepBack],
  [t.toBreakpointKey, t.toBreakpoint],
  [cs.program.breakpointKey, cs.about.toggleBreakpoint],
  [cs.puzzle.closeKey, cs.about.closeWindow],
  [cs.about.deleteKey, cs.about.deletePiece],
]

/** "O programu" (About) window: what the tool is for and the keyboard shortcuts. */
export function AboutSheet({ state, actions }: ViewProps) {
  return (
    <Sheet open={state.aboutOpen} label={cs.about.title} size="small" onClose={actions.closeAbout}>
      <SheetCard title={cs.about.title} closeLabel={cs.about.close} onClose={actions.closeAbout}>
        {cs.about.text.map(p => <p key={p}>{p}</p>)}
        <h3>{cs.about.shortcuts}</h3>
        <ShortcutList items={shortcuts} />
      </SheetCard>
    </Sheet>
  )
}
