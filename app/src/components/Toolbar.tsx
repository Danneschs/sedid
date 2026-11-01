import type { ReactNode } from 'react'
import { cs } from '../cs'
import { Icon } from './Icon'
import s from './Toolbar.module.css'

/** 72 px action bar: controls, optional icons on the right. */
export function ActionBar({ children, end }: { children: ReactNode; end?: ReactNode }) {
  return (
    <div className={s.bar}>
      {children}
      <div className={s.end}>{end}</div>
    </div>
  )
}

type OptionsRowProps = { collapsed?: boolean; onToggle?: () => void; summary: string; children: ReactNode }

/** Collapsible options row. When collapsed it shows a summary of the enabled options. */
export function OptionsRow({ collapsed, onToggle, summary, children }: OptionsRowProps) {
  return (
    <div className={s.options}>
      <button
        type="button"
        className={`${s.optionsToggle} ${collapsed ? s.isCollapsed : ''}`}
        aria-expanded={!collapsed}
        onClick={onToggle}
      >
        <Icon name="chevron" size={16} />
        {cs.options.title}
      </button>
      {collapsed ? <span className={s.summary}>{summary || cs.options.none}</span> : children}
    </div>
  )
}
