import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Icon, type IconName } from './Icon'
import s from './Controls.module.css'

/** „Krok (F10)“: popisek se zkratkou pro title. */
const withShortcut = (label: string, shortcut?: string) => (shortcut ? `${label} (${shortcut})` : label)

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: 'primary' | 'marker' | 'ghost' | 'danger'
  size?: 'main' | 'step' | 'ctl'
  icon?: IconName
  /** Klávesová zkratka, ukáže se v title. */
  shortcut?: string
  children: string
}

/** Tlačítko s textem. Primary = jediná hlavní akce, marker = jen „Krok“. */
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

/** Vzácnější akce: jen ikona, popisek v aria-label a title (se zkratkou). */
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

/** Bílá pilulka s průhlednými tlačítky uvnitř. */
export function ButtonGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} className={s.group}>
      {children}
    </div>
  )
}

type ToggleProps = { label: string; hint?: string; checked: boolean; onChange?: (checked: boolean) => void }

/** Přepínač jako pilulka. Skutečné zaškrtávátko zůstává, jen je restylované. */
export function TogglePill({ label, hint, checked, onChange }: ToggleProps) {
  return (
    <label className={s.toggle} title={hint}>
      <input
        type="checkbox"
        title={hint}
        checked={checked}
        // bez onChange je přepínač jen ukázka; readOnly utiší varování Reactu
        readOnly={!onChange}
        onChange={e => onChange?.(e.target.checked)}
      />
      {label}
    </label>
  )
}

/** Možnost pro Select, Tabs a ChoicePills: hodnota pro logiku, popisek pro člověka. */
export type Choice<T extends string> = { value: T; label: string }

/** Společné props všech výběrů jedné možnosti. */
export type ChoiceProps<T extends string> = {
  label: string
  options: Choice<T>[]
  value: T
  onChange?: (value: T) => void
}

/** Výběr jako pilulka (rychlost přehrávání, kódování). */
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
 * Záložky v hlavičce zóny. Aktivní je tmavá pilulka.
 * Pro čtečky je to skupina přepínacích tlačítek (aria-pressed): plný vzor tablist by
 * potřeboval tabpanely a ovládání šipkami, které tu nemá smysl.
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

export type ChipKind = 'pattern' | 'hold' | 'output' | 'skipped' | 'changed' | 'neutral'

/** Malý štítek. Barvy stavů stejné jako rámečky hodnot. */
export function Chip({ kind = 'neutral', children }: { kind?: ChipKind; children: ReactNode }) {
  return <span className={`${s.chip} ${s[`chip_${kind}`]}`}>{children}</span>
}

/** Kód příkazu ve žlutém štítku (hero, nápovědy). */
export function CodeChip({ children }: { children: ReactNode }) {
  return <code className={s.codeChip}>{children}</code>
}

/** Kontextová pilulka nad hero větou. První je tmavá. */
export function ContextPill({ dark, children }: { dark?: boolean; children: ReactNode }) {
  return <span className={`${s.context} ${dark ? s.contextDark : ''}`}>{children}</span>
}
