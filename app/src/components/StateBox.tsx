import { cs } from '../cs'
import { Visible } from './Visible'
import s from './StateBox.module.css'

type StateBoxProps = {
  kind: 'pattern' | 'hold'
  value: string
  changed?: boolean
}

/** Value of one of the two sed states. When changed: full border and a yellow flag. */
export function StateBox({ kind, value, changed }: StateBoxProps) {
  return (
    <div className={`${s.state} ${s[kind]} ${changed ? s.changed : ''}`}>
      <div className={s.head}>
        <h3 className={s.title}>{cs.state[kind]}</h3>
        {changed && <span className={s.flag}>{cs.state.changed}</span>}
      </div>
      <pre className={s.value}>{value ? <Visible text={value} /> : <span className={s.empty}>{cs.state.empty}</span>}</pre>
    </div>
  )
}
