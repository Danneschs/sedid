import { ContextPill } from '../components/Controls'
import { EmptyNote } from '../components/List'
import { Panel } from '../components/Panel'
import { Timeline } from '../components/Timeline'
import { cs } from '../cs'
import { timelineStep } from './describe'
import type { ZoneProps } from './types'

/** Steps zone: timeline by cycles, a click jumps to the step. */
export function StepsZone({ state, actions, headProps }: ZoneProps) {
  const { run } = state
  return (
    <Panel
      title={cs.zones.steps}
      collapsed={state.layout.collapsed.steps}
      onToggle={() => actions.toggleZone('steps')}
      headProps={headProps}
      dragHint={cs.layout.dragZone}
      extras={run && <ContextPill dark>{cs.steps.count(run.total)}</ContextPill>}
    >
      {run ? (
        <Timeline
          cycles={run.cycles.map(c => ({ n: c.n, steps: c.steps.map(timelineStep) }))}
          current={run.current.step}
          hiddenBefore={run.hiddenBefore}
          hiddenAfter={run.hiddenAfter}
          onSelect={actions.jumpToStep}
        />
      ) : (
        <EmptyNote>{cs.steps.empty}</EmptyNote>
      )}
    </Panel>
  )
}
