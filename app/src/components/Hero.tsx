import type { ReactNode } from 'react'
import { cs } from '../cs'
import { CodeChip, ContextPill } from './Controls'
import s from './Hero.module.css'

type HeroProps = {
  /** Without progress the hero is in the "nothing has run yet" state. */
  progress?: { step: number; total: number }
  context?: string[]
  code?: string
  children: ReactNode
}

/** Main "what just happened" sentence: context, sentence with the code in a chip, progress bar. */
export function Hero({ progress, context = [], code, children }: HeroProps) {
  const ratio = progress?.total ? progress.step / progress.total : 0
  return (
    <div className={s.hero}>
      {progress && (
        <div className={s.context}>
          <ContextPill dark>{cs.hero.stepOf(progress.step, progress.total)}</ContextPill>
          {context.map(c => <ContextPill key={c}>{c}</ContextPill>)}
        </div>
      )}
      <p className={s.sentence} aria-live="polite">
        {code && <><CodeChip>{code}</CodeChip>{': '}</>}
        {children}
      </p>
      <div
        className={s.progress}
        {...(progress && {
          role: 'progressbar',
          'aria-label': cs.hero.progress,
          'aria-valuemin': 1,
          'aria-valuemax': progress.total,
          'aria-valuenow': progress.step,
        })}
      >
        <span style={{ width: `${ratio * 100}%` }} />
      </div>
    </div>
  )
}
