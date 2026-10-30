import { cs } from '../cs'
import { Visible } from './Visible'
import s from './StateBox.module.css'

type StateBoxProps = {
  kind: 'pattern' | 'hold'
  value: string
  changed?: boolean
}

/** Hodnota jednoho ze dvou stavů sedu. Při změně plný rámeček a žlutý štítek. */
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
