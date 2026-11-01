import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from 'react'
import { cs } from '../cs'
import s from './Nav.module.css'

/** Brand "SEDid": "SED" in mono on the accent, rotated by −3°. */
export function Brand() {
  return (
    <h1 className={s.brand}>
      <code className={s.brandMark}>{cs.brand.mark}</code>
      {cs.brand.rest}
    </h1>
  )
}

type NavBarProps = {
  /** Accessible name of the <nav> landmark. */
  label: string
  /** NavTab items. */
  children: ReactNode
  /** Global icon buttons on the right. */
  end?: ReactNode
}

/** App navigation bar: brand on the left, section tabs, global icons on the right. */
export function NavBar({ label, children, end }: NavBarProps) {
  return (
    <header className={s.bar}>
      <Brand />
      <nav aria-label={label} className={s.tabs}>
        {children}
      </nav>
      <div className={s.end}>{end}</div>
    </header>
  )
}

type NavTabProps = { active?: boolean; children: ReactNode } & (
  | ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
  | ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
)

/**
 * Tab in the NavBar, underlined when active. With href it is a link (aria-current="page" when active),
 * without it a button (a section shown as a modal).
 */
export function NavTab({ active, children, ...rest }: NavTabProps) {
  const className = `${s.tab} ${active ? s.active : ''}`
  if (rest.href !== undefined) {
    return (
      <a {...rest} className={className} aria-current={active ? 'page' : undefined}>
        {children}
      </a>
    )
  }
  return (
    <button type="button" {...rest} className={className}>
      {children}
    </button>
  )
}
