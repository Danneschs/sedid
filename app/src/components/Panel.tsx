import type { HTMLAttributes, ReactNode } from 'react'
import { Icon } from './Icon'
import s from './Panel.module.css'

type PanelProps = {
  title: string
  collapsed?: boolean
  onToggle?: () => void
  extras?: ReactNode
  children?: ReactNode
  /** Props hlavičky, třeba draggable a obsluha tažení zóny. */
  headProps?: HTMLAttributes<HTMLElement>
  /** Popisek úchytu; s ním se v hlavičce ukáže ikona, za kterou jde zónu přetáhnout. */
  dragHint?: string
}

/** Zóna: bílá plocha, nadpis se šipkou jako jedno tlačítko, vpravo doplňky. */
export function Panel({ title, collapsed, onToggle, extras, children, headProps, dragHint }: PanelProps) {
  return (
    <section className={`${s.panel} ${collapsed ? s.collapsed : ''}`} aria-label={title}>
      <header className={`${s.head} ${dragHint ? s.draggable : ''}`} {...headProps}>
        <h2>
          <button type="button" className={s.toggle} aria-expanded={!collapsed} onClick={onToggle}>
            <Icon name="chevron" size={18} />
            {title}
          </button>
        </h2>
        {extras && !collapsed && <div className={s.extras}>{extras}</div>}
        {dragHint && (
          <span className={s.grip} title={dragHint}>
            <Icon name="grip" size={18} />
          </span>
        )}
      </header>
      {!collapsed && <div className={s.body}>{children}</div>}
    </section>
  )
}

/** Sbalený celý sloupec: svislá lišta 48 px s otočeným názvem. */
export function Rail({ title, onClick }: { title: string; onClick?: () => void }) {
  return (
    <button type="button" className={s.rail} aria-expanded={false} onClick={onClick}>
      <Icon name="chevron" size={18} />
      <span>{title}</span>
    </button>
  )
}
