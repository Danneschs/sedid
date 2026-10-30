import type { ButtonHTMLAttributes, HTMLAttributes, ReactNode } from 'react'
import { cs } from '../../cs'
import { Button, IconButton } from '../Controls'
import s from './puzzle.module.css'

/** Skupina dílků; každá má svou barvu (--g-*) a název v cs.puzzle.groups. */
export type Group = 'edit' | 'print' | 'hold' | 'flow' | 'jump' | 'file' | 'struct'

type PieceProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  group: Group
  letter: string
  name: string
  params?: string[]
  selected?: boolean
}

/** Dílek: písmeno příkazu, český název, bílé štítky s adresou a parametry. Ostatní props jdou na tlačítko (tažení). */
export function Piece({ group, letter, name, params, selected, ...rest }: PieceProps) {
  return (
    <button type="button" className={`${s.piece} ${s[group]}`} aria-pressed={selected} {...rest}>
      <code className={s.letter}>{letter}</code>
      <span className={s.name}>{name}</span>
      {params?.map((p, i) => <code key={i} className={s.param}>{p}</code>)}
    </button>
  )
}

type BlockProps = {
  name: string
  params?: string[]
  selected?: boolean
  children?: ReactNode
  /** Props hlavičky (výběr, tažení), vnitřku a spodní čelisti (cíle puštění). */
  headProps?: ButtonHTMLAttributes<HTMLButtonElement>
  innerProps?: HTMLAttributes<HTMLDivElement>
  jawProps?: HTMLAttributes<HTMLDivElement>
}

/** Blok s obsahem ve tvaru C: hlavička, levé rameno, vnitřek, spodní čelist se závorkou. */
export function Block({ name, params, selected, children, headProps, innerProps, jawProps }: BlockProps) {
  return (
    <div className={`${s.block} ${s.struct}`}>
      <button type="button" className={s.blockHead} aria-pressed={selected} {...headProps}>
        <code className={s.letter}>{'{'}</code>
        <span className={s.name}>{name}</span>
        {params?.map((p, i) => <code key={i} className={s.param}>{p}</code>)}
      </button>
      <div className={s.blockInner} {...innerProps}>{children}</div>
      <div className={s.blockJaw} {...jawProps}><code className={s.letter}>{'}'}</code></div>
    </div>
  )
}

/** Čárkovaná mezera ve tvaru dílku: sem zapadne tažený dílek. */
export function DropGap(props: HTMLAttributes<HTMLDivElement>) {
  return <div className={s.gap} {...props}>{cs.puzzle.dropHere}</div>
}

/** Skupina v krabičce dílků: barevný čtvereček u nadpisu, dílky v plné šířce. */
export function PaletteGroup({ group, children }: { group: Group; children: ReactNode }) {
  return (
    <section className={s.paletteGroup}>
      <h3 className={s.paletteHead}>
        <span className={`${s.swatch} ${s[group]}`} />
        {cs.puzzle.groups[group]}
      </h3>
      <div className={s.stack}>{children}</div>
    </section>
  )
}

/** Plocha s tečkovanou mřížkou. Prázdná ukazuje výzvu. Ostatní props (cíl puštění, klávesy) jdou na plochu. */
export function Canvas({ children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={s.canvas} {...rest}>
      {children ? <div className={s.stack}>{children}</div> : <p className={s.emptyCanvas}>{cs.puzzle.emptyCanvas}</p>}
    </div>
  )
}

type SettingsProps = {
  group: Group
  letter: string
  name: string
  explain: string
  children?: ReactNode
  canMoveUp: boolean
  canMoveDown: boolean
  onUp?: () => void
  onDown?: () => void
  onDuplicate?: () => void
  onRemove?: () => void
}

/** Nastavení vybraného dílku: barevná hlavička s vysvětlením, volby, akce. */
export function Settings(props: SettingsProps) {
  const { group, letter, name, explain, children, canMoveUp, canMoveDown, onUp, onDown, onDuplicate, onRemove } = props
  return (
    <div className={s.settings}>
      <div className={`${s.settingsHead} ${s[group]}`}>
        <p><code className={s.letter}>{letter}</code> <b>{name}</b></p>
        <p className={s.explain}>{explain}</p>
      </div>
      <div className={s.settingsBody}>{children}</div>
      <div className={s.settingsActions}>
        <Button icon="up" disabled={!canMoveUp} onClick={onUp}>{cs.puzzle.up}</Button>
        <Button icon="chevron" disabled={!canMoveDown} onClick={onDown}>{cs.puzzle.down}</Button>
        <Button icon="copy" onClick={onDuplicate}>{cs.puzzle.duplicate}</Button>
        <Button icon="trash" variant="danger" className={s.delete} onClick={onRemove}>{cs.puzzle.remove}</Button>
      </div>
    </div>
  )
}

/** Nastavení bez vybraného dílku. */
export function SettingsEmpty() {
  return <p className={s.settingsEmpty}>{cs.puzzle.noSelection}</p>
}

type PuzzleWindowProps = {
  palette: ReactNode
  canvas: ReactNode
  settings: ReactNode
  script: string
  onClose?: () => void
}

/** Okno skládačky: krabička | plocha | nastavení, dole živý text skriptu. */
export function PuzzleWindow({ palette, canvas, settings, script, onClose }: PuzzleWindowProps) {
  return (
    <div className={s.window}>
      <header className={s.windowHead}>
        <h2>{cs.puzzle.title}</h2>
        <IconButton icon="close" label={cs.puzzle.close} shortcut={cs.puzzle.closeKey} onClick={onClose} />
      </header>
      <div className={s.columns}>
        <aside className={s.palette} aria-label={cs.puzzle.palette}>{palette}</aside>
        {canvas}
        <aside className={s.side} aria-label={cs.puzzle.settings}>{settings}</aside>
      </div>
      <footer className={s.result}>
        <span>{cs.puzzle.result}</span>
        <code>{script}</code>
      </footer>
    </div>
  )
}
