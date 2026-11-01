import type { HTMLAttributes, ReactNode } from 'react'
import { Icon } from './Icon'
import s from './Panel.module.css'

type PanelProps = {
  title: string
  collapsed?: boolean
  onToggle?: () => void
  extras?: ReactNode
  children?: ReactNode
  /** Header props, e.g. draggable and zone drag handlers. */
  headProps?: HTMLAttributes<HTMLElement>
  /** Grip label; with it the header shows an icon to drag the zone by. */
  dragHint?: string
}

/** Zone: white surface, heading with chevron as one button, extras on the right. */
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

/** A whole collapsed column: 48 px vertical rail with a rotated title. */
export function Rail({ title, onClick }: { title: string; onClick?: () => void }) {
  return (
    <button type="button" className={s.rail} aria-expanded={false} onClick={onClick}>
      <Icon name="chevron" size={18} />
      <span>{title}</span>
    </button>
  )
}
