import { IconButton, Tabs } from '../components/Controls'
import { Hero } from '../components/Hero'
import { Split, Stack, Subsection } from '../components/Layout'
import { EmptyNote } from '../components/List'
import { Output } from '../components/Output'
import { Panel } from '../components/Panel'
import { Program } from '../components/Program'
import { StateBox } from '../components/StateBox'
import { cs } from '../cs'
import { choices } from './choices'
import { heroSentence } from './describe'
import type { DebuggerState, Run, ZoneProps } from './types'

const outputModes = choices(cs.outputModes)

/** Debugger zone: main sentence, program, both states and output. */
export function DebuggerZone({ state, actions, headProps }: ZoneProps) {
  const { run } = state
  const snap = run?.current

  return (
    <Panel
      title={cs.zones.debugger}
      collapsed={state.layout.collapsed.debugger}
      onToggle={() => actions.toggleZone('debugger')}
      headProps={headProps}
      dragHint={cs.layout.dragZone}
    >
      <Stack gap={24}>
        {run ? <RunHero run={run} /> : <Hero>{cs.hero.idle}</Hero>}

        <Split>
          <Subsection title={cs.program.title}>
            {run ? (
              <Program
                lines={run.program}
                current={run.current.programLine}
                breakpoints={state.breakpoints}
                onToggleBreakpoint={actions.toggleBreakpoint}
              />
            ) : (
              <EmptyNote>{cs.program.empty}</EmptyNote>
            )}
          </Subsection>
          <Stack gap={16}>
            <StateBox kind="pattern" value={snap?.pattern ?? ''} changed={snap?.patternChanged} />
            <StateBox kind="hold" value={snap?.hold ?? ''} changed={snap?.holdChanged} />
          </Stack>
        </Split>

        <Subsection
          title={cs.output.title}
          extras={
            <>
              <Tabs label={cs.outputModeLabel} options={outputModes} value={state.outputMode} onChange={actions.setOutputMode} />
              <span>
                <IconButton icon="save" label={cs.output.save} disabled={!run} onClick={actions.saveOutput} />
                <IconButton icon="download" label={cs.output.download} disabled={!run} onClick={actions.downloadOutput} />
              </span>
            </>
          }
        >
          <Output {...outputView(state)} />
        </Subsection>
      </Stack>
    </Panel>
  )
}

function RunHero({ run }: { run: Run }) {
  const snap = run.current
  const { code, text } = heroSentence(snap)
  return (
    <Hero
      progress={{ step: snap.step, total: run.total }}
      context={[cs.steps.cycle(snap.cycle), cs.hero.line(snap.line)]}
      code={code}
    >
      {text}
    </Hero>
  )
}

/** What to show in the output for the mode "Do kroku" (to step) / "Celý" (all). */
function outputView({ run, outputMode }: DebuggerState) {
  if (!run) return { before: '', empty: cs.output.nothingYet }
  if (outputMode === 'all') return { before: run.fullOutput, empty: cs.output.nothingAtAll }
  return { before: run.current.outputBefore, fresh: run.current.outputFresh, empty: cs.output.nothingToStep }
}
