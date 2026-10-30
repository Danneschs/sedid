import { useEffect, useRef } from 'react'
import { cs } from '../cs'
import { Chip } from './Controls'
import s from './Timeline.module.css'

export type StepTag = keyof typeof cs.steps.tags
/** Řádek časové osy. mono = popisek je kód (příkaz), ne věta. */
export type Step = { n: number; label: string; mono?: boolean; tags: StepTag[] }
export type Cycle = { n: number; steps: Step[] }

type TimelineProps = {
  cycles: Cycle[]
  current: number
  hiddenBefore?: number
  hiddenAfter?: number
  onSelect?: (step: number) => void
}

/** Časová osa kroků po cyklech. Aktuální krok žlutě, minulé šedě. */
export function Timeline({ cycles, current, hiddenBefore, hiddenAfter, onSelect }: TimelineProps) {
  // Aktuální krok se po změně sám posune do zorného pole (při prvním vykreslení ne, posunula by se celá stránka)
  const currentRef = useRef<HTMLButtonElement>(null)
  const shownStep = useRef(current)
  useEffect(() => {
    if (shownStep.current === current) return
    shownStep.current = current
    currentRef.current?.scrollIntoView({ block: 'nearest' })
  }, [current])

  return (
    <div className={s.timeline}>
      {hiddenBefore ? <p className={s.hidden}>{cs.steps.hiddenBefore(hiddenBefore)}</p> : null}
      {cycles.map(c => (
        <div key={c.n} className={s.cycle}>
          <h3 className={s.cycleHead}>
            <span className={s.node}>{c.n}</span>
            {cs.steps.cycle(c.n)}
          </h3>
          <ol className={s.steps}>
            {c.steps.map(st => (
              <li key={st.n}>
                <button
                  ref={st.n === current ? currentRef : undefined}
                  type="button"
                  className={`${s.step} ${st.n < current ? s.past : ''}`}
                  aria-current={st.n === current ? 'step' : undefined}
                  onClick={() => onSelect?.(st.n)}
                >
                  <span className={s.num}>{st.n}</span>
                  <span className={st.mono ? s.mono : s.label}>{st.label}</span>
                  <span className={s.tags}>
                    {st.tags.map(t => <Chip key={t} kind={t}>{cs.steps.tags[t]}</Chip>)}
                  </span>
                </button>
              </li>
            ))}
          </ol>
        </div>
      ))}
      {hiddenAfter ? <p className={s.hidden}>{cs.steps.hiddenAfter(hiddenAfter)}</p> : null}
    </div>
  )
}
