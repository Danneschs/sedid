import type { ReactNode } from 'react'
import { cs } from '../cs'
import { IconButton } from './Controls'
import s from './Message.module.css'

type MessageProps = {
  kind: 'info' | 'warn' | 'error'
  children: ReactNode
  action?: ReactNode
  onClose?: () => void
}

/** Zpráva pod lištou nebo v zóně. Bez rámečku, rozlišená pozadím. Křížek jen s onClose. */
export function Message({ kind, children, action, onClose }: MessageProps) {
  return (
    <div className={`${s.message} ${s[kind]}`} role={kind === 'error' ? 'alert' : 'status'}>
      <p>{children}</p>
      {action}
      {onClose && <IconButton icon="close" label={cs.notices.close} className={s.close} onClick={onClose} />}
    </div>
  )
}
