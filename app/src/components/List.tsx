import type { ReactNode } from 'react'
import s from './List.module.css'

/** Empty state: call to action, optionally with a button. */
export function EmptyNote({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className={s.empty}>
      <p>{children}</p>
      {action}
    </div>
  )
}

/** Item of ItemList; detail is shown in mono under the title. */
export type ListItem = { id: string; title: string; detail?: string }

type ItemListProps = {
  items: ListItem[]
  /** Action for each item, e.g. the "Vložit recept" (Insert recipe) button. */
  action?: (item: ListItem) => ReactNode
}

/** List of items (recipes, saved scripts, files): title, mono preview, actions on the right. */
export function ItemList({ items, action }: ItemListProps) {
  return (
    <ul className={s.list}>
      {items.map(item => (
        <li key={item.id} className={s.item}>
          <div className={s.text}>
            <span className={s.title}>{item.title}</span>
            {item.detail && <code className={s.detail}>{item.detail}</code>}
          </div>
          {action?.(item)}
        </li>
      ))}
    </ul>
  )
}

/** Keyboard shortcuts: key on the left, what it does on the right. */
export function ShortcutList({ items }: { items: [key: string, label: string][] }) {
  return (
    <dl className={s.shortcuts}>
      {items.map(([key, label]) => (
        <div key={key} className={s.shortcut}>
          <dt><kbd>{key}</kbd></dt>
          <dd>{label}</dd>
        </div>
      ))}
    </dl>
  )
}
