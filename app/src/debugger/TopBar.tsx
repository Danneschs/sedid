import { Button, ButtonGroup, IconButton, Select, TogglePill } from '../components/Controls'
import { Message } from '../components/Message'
import { ActionBar, OptionsRow } from '../components/Toolbar'
import { cs } from '../cs'
import { choices } from './choices'
import { stepping } from './shortcuts'
import type { NoticeCode, OptionKey, ViewProps } from './types'

const t = cs.toolbar
const optionKeys = Object.keys(cs.optionLabels) as OptionKey[]
const speeds = choices(cs.speeds)
const encodings = choices(cs.encodings)

const noticeKind: Record<NoticeCode, 'info' | 'warn' | 'error'> = {
  stale: 'warn',
  noStorage: 'warn',
  recipeInserted: 'info',
  scriptSaved: 'info',
  linkCopied: 'info',
  runFailed: 'error',
  demo: 'info',
  notConnected: 'info',
  outputSaved: 'info',
}

/** Action bar, options row and the notices under them. */
export function TopBar({ state, actions }: ViewProps) {
  const { run, options } = state
  const { atStart, atEnd } = stepping(run)
  const enabled = optionKeys.filter(k => options.flags[k]).map(k => cs.optionLabels[k][0])

  return (
    <>
      <ActionBar
        end={
          <>
            <IconButton variant="round" icon="link" label={t.share} onClick={actions.share} />
            <IconButton variant="round" icon="info" label={t.about} onClick={actions.showAbout} />
          </>
        }
      >
        <Button variant="primary" size="main" icon="run" shortcut={t.runKey} onClick={actions.run}>
          {t.run}
        </Button>
        <ButtonGroup label={t.stepping}>
          <IconButton size="step" icon="restart" label={t.restart} disabled={atStart} onClick={actions.restart} />
          <Button size="step" icon="stepBack" shortcut={t.stepBackKey} disabled={atStart} onClick={actions.stepBack}>
            {t.stepBack}
          </Button>
          <Button size="step" variant="marker" icon="step" shortcut={t.stepKey} disabled={atEnd} onClick={actions.step}>
            {t.step}
          </Button>
          <IconButton size="step" icon="skipCycle" label={t.skipCycle} disabled={atEnd} onClick={actions.skipCycle} />
          <IconButton
            size="step"
            icon="toBreakpoint"
            label={t.toBreakpoint}
            shortcut={t.toBreakpointKey}
            disabled={atEnd}
            onClick={actions.runToBreakpoint}
          />
        </ButtonGroup>
        <ButtonGroup label={t.playback}>
          <Button size="step" icon={state.playing ? 'pause' : 'play'} disabled={atEnd && !state.playing} onClick={actions.togglePlay}>
            {state.playing ? t.pause : t.play}
          </Button>
          <Select label={t.speed} options={speeds} value={state.speed} onChange={actions.setSpeed} />
        </ButtonGroup>
      </ActionBar>

      <OptionsRow collapsed={state.optionsCollapsed} onToggle={actions.toggleOptions} summary={enabled.join(' ')}>
        {optionKeys.map(k => (
          <TogglePill
            key={k}
            label={cs.optionLabels[k][0]}
            hint={cs.optionLabels[k][1]}
            checked={options.flags[k]}
            onChange={on => actions.setOption(k, on)}
          />
        ))}
        <Select label={cs.options.encoding} options={encodings} value={options.encoding} onChange={actions.setEncoding} />
      </OptionsRow>

      {state.notices.map(n => (
        <Message
          key={n.id}
          kind={noticeKind[n.code]}
          onClose={() => actions.dismissNotice(n.id)}
          action={
            n.code === 'stale' && (
              <Button variant="primary" icon="run" onClick={actions.run}>{cs.notices.rerun}</Button>
            )
          }
        >
          {cs.notices.text[n.code]}
          {n.detail && ` ${n.detail}`}
        </Message>
      ))}
    </>
  )
}
