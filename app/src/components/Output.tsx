import { Visible } from './Visible'
import s from './Output.module.css'

type OutputProps = {
  before: string
  /** Výstup aktuálního kroku, zvýrazní se žlutě. */
  fresh?: string
  /** Text, když není co ukázat. */
  empty: string
}

/** Plocha výstupu. Přepínač Do kroku / Celý a akce patří do nadpisu nad ní. */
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
