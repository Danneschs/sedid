import type { ReactNode } from 'react'
import s from './List.module.css'

/** Prázdný stav: výzva k akci, volitelně s tlačítkem. */
export function EmptyNote({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className={s.empty}>
      <p>{children}</p>
      {action}
    </div>
  )
}

export type ListItem = { id: string; title: string; detail?: string }

type ItemListProps = {
  items: ListItem[]
  /** Akce u každé položky, třeba tlačítko „Vložit recept“. */
  action?: (item: ListItem) => ReactNode
}

/** Seznam položek (recepty, uložené skripty, soubory): název, ukázka v mono, akce vpravo. */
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

/** Klávesové zkratky: klávesa vlevo, co dělá vpravo. */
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
