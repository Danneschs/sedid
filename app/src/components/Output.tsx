import { Visible } from './Visible'
import s from './Output.module.css'

type OutputProps = {
  before: string
  /** Output of the current step, highlighted in yellow. */
  fresh?: string
  /** Text when there is nothing to show. */
  empty: string
}

/** Output area. The "Do kroku / Celý" switch and the actions belong in the heading above it. */
export function Output({ before, fresh, empty }: OutputProps) {
  return (
    <pre className={s.text}>
      {!before && !fresh ? (
        <span className={s.empty}>{empty}</span>
      ) : (
        <>
          <Visible text={before} />
          {fresh && <mark className={s.fresh}><Visible text={fresh} /></mark>}
        </>
      )}
    </pre>
  )
}
