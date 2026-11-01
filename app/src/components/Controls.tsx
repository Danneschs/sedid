import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import s from './Controls.module.css'

/** "Krok (F10)": label with its shortcut, for title. */
const withShortcut = (label: string, shortcut?: string) => (shortcut ? `${label} (${shortcut})` : label)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'marker' | 'ghost' | 'danger'
  size?: 'main' | 'step' | 'ctl'
  icon?: IconName
  /** Keyboard shortcut, shown in title. */
  shortcut?: string
  children: string
}

/** Button with text. Primary = the single main action, marker = only "Krok" (Step). */
export function Button({ variant = 'ghost', size = 'ctl', icon, shortcut, children, className, ...rest }: ButtonProps) {
  return (
    <button
      type="button"
      title={shortcut && withShortcut(children, shortcut)}
      className={`${s.button} ${s[variant]} ${s[size]} ${className ?? ''}`}
      {...rest}
    >
      {icon && <Icon name={icon} size={size === 'main' ? 20 : 18} />}
      {children}
    </button>
  )
}

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  icon: IconName
  label: string
  shortcut?: string
  size?: 'step' | 'ctl'
  variant?: 'ghost' | 'round'
}

/** Rarer actions: icon only, label in aria-label and title (with shortcut). */
export function IconButton({ icon, label, shortcut, size = 'ctl', variant = 'ghost', className, ...rest }: IconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={withShortcut(label, shortcut)}
      className={`${s.button} ${s.iconOnly} ${s[variant]} ${s[size]} ${className ?? ''}`}
      {...rest}
    >
      <Icon name={icon} size={18} />
    </button>
  )
}

/** White pill with transparent buttons inside. */
export function ButtonGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className={s.group}>
      {children}
    </div>
  )
}

type ToggleProps = { label: string; hint?: string; checked: boolean; onChange?: (checked: boolean) => void }

/** Toggle as a pill. The real checkbox stays, it is only restyled. */
export function TogglePill({ label, hint, checked, onChange }: ToggleProps) {
  return (
    <label className={s.toggle} title={hint}>
      <input
        type="checkbox"
        title={hint}
        checked={checked}
        // without onChange the toggle is only a demo; readOnly silences the React warning
        readOnly={!onChange}
        onChange={e => onChange?.(e.target.checked)}
      />
      {label}
    </label>
  )
}

/** Option for Select, Tabs and ChoicePills: value for the logic, label for humans. */
export type Choice<T extends string> = { value: T; label: string }

/** Common props of all single-choice selectors. */
export type ChoiceProps<T extends string> = {
  label: string
  options: Choice<T>[]
  value: T
  onChange?: (value: T) => void
}

/** Select as a pill (playback speed, encoding). */
export function Select<T extends string>({ label, options, value, onChange }: ChoiceProps<T>) {
  return (
    <span className={s.selectWrap}>
      <select
        aria-label={label}
        title={label}
        className={s.select}
        value={value}
        onChange={e => onChange?.(e.target.value as T)}
      >
        {options.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
      <Icon name="chevron" size={16} />
    </span>
  )
}

/**
 * Tabs in a zone header. The active one is a dark pill.
 * For screen readers it is a group of toggle buttons (aria-pressed): the full tablist pattern would
 * need tabpanels and arrow-key control, which make no sense here.
 */
export function Tabs<T extends string>({ label, options, value, onChange }: ChoiceProps<T>) {
  return (
    <div role="group" aria-label={label} className={s.tabs}>
      {options.map(o => (
        <button
          key={o.value}
          type="button"
          aria-pressed={o.value === value}
          className={s.tab}
          onClick={() => onChange?.(o.value)}
        >
          {o.label}
        </button>
      ))}
    </div>
  )
}

/** Color variant of a Chip. */
export type ChipKind = 'pattern' | 'hold' | 'output' | 'skipped' | 'changed' | 'neutral'

/** Small chip. State colors match the value boxes. */
export function Chip({ kind = 'neutral', children }: { kind?: ChipKind; children: ReactNode }) {
  return <span className={`${s.chip} ${s[`chip_${kind}`]}`}>{children}</span>
}

/** Command code in a yellow chip (hero, hints). */
export function CodeChip({ children }: { children: ReactNode }) {
  return <code className={s.codeChip}>{children}</code>
}

/** Context pill above the hero sentence. The first one is dark. */
export function ContextPill({ dark, children }: { dark?: boolean; children: ReactNode }) {
  return <span className={`${s.context} ${dark ? s.contextDark : ''}`}>{children}</span>
}
