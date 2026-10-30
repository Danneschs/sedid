import type { HTMLAttributes, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import s from './Layout.module.css'

/** Celé okno: lišta nahoře, sloupce zón pod ní. Stránka se neposouvá, posouvají se zóny. */
export function Shell({ top, children }: { top: ReactNode; children: ReactNode }) {
  return (
    <div className={s.shell}>
      <div className={s.top}>{top}</div>
      {children}
    </div>
  )
}

/** Řada sloupců zón, hlavní obsah stránky. Mezi sloupci jsou táhla (Splitter). */
export function Columns({ children }: { children: ReactNode }) {
  return <main className={s.columns}>{children}</main>
}

/** Sloupec zón pod sebou. grow = poměrná šířka vůči ostatním sloupcům. */
export function Column({ grow, children }: { grow: number; children: ReactNode }) {
  return <div className={s.column} style={{ flexGrow: grow }}>{children}</div>
}

export type DropSide = 'before' | 'after' | 'left' | 'right'

type ZoneSlotProps = HTMLAttributes<HTMLDivElement> & {
  /** Poměrná výška ve sloupci; bez ní (sbalená zóna) má slot jen výšku obsahu. */
  grow?: number
  /** Kam by tažená zóna zapadla; ukáže se čárkovaná plocha. */
  drop?: DropSide | null
}

/** Místo pro jednu zónu ve sloupci. Přijímá puštění tažené zóny. */
export function ZoneSlot({ grow, drop, children, ...rest }: ZoneSlotProps) {
  return (
    <div className={`${s.slot} ${grow === undefined ? s.fixed : ''}`} style={{ flexGrow: grow }} {...rest}>
      {children}
      {drop && <div className={`${s.drop} ${s[drop]}`} />}
    </div>
  )
}

type SplitterProps = {
  /** columns = táhlo mezi sloupci (táhne se do stran), rows = mezi zónami nad sebou. */
  direction: 'columns' | 'rows'
  label: string
  /** Nový podíl předchozího souseda na velikosti obou sousedů (0–1). */
  onResize?: (share: number) => void
  /** Bez táhla, jen mezera (vedle sbalené zóny není co roztahovat). */
  disabled?: boolean
  /** Nejmenší velikost souseda v px; u sloupců výchozí --min-column. */
  min?: number
}

const KEY_STEP: Record<string, number> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }

/** Nejmenší šířka sloupce z tokenu, aby CSS a táhlo říkaly totéž. */
const minColumn = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--min-column')) || 330

/** Táhlo mezi dvěma sousedními prvky (předchozím a následujícím). Myší i šipkami. */
export function Splitter({ direction, label, onResize, disabled, min }: SplitterProps) {
  const horizontal = direction === 'columns'
  const base = `${s.splitter} ${horizontal ? s.betweenColumns : s.betweenRows}`
  if (disabled || !onResize) return <div className={base} aria-hidden="true" />

  // Velikosti obou sousedů v px
  const measure = (el: HTMLElement) => {
    const prev = el.previousElementSibling!.getBoundingClientRect()
    const next = el.nextElementSibling!.getBoundingClientRect()
    return horizontal ? [prev.width, next.width] : [prev.height, next.height]
  }
  const resizeTo = (prevPx: number, total: number) => {
    const least = min ?? (horizontal ? minColumn() : 120)
    onResize(Math.min(Math.max(prevPx, least), total - least) / total)
  }

  function onPointerDown(e: PointerEvent<HTMLDivElement>) {
    const el = e.currentTarget
    const [prev, next] = measure(el)
    const start = horizontal ? e.clientX : e.clientY
    el.setPointerCapture(e.pointerId)
    const move = (ev: globalThis.PointerEvent) => resizeTo(prev + (horizontal ? ev.clientX : ev.clientY) - start, prev + next)
    const stop = () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerup', stop)
    }
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerup', stop)
  }

  function onKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const step = KEY_STEP[e.key]
    if (!step) return
    e.preventDefault()
    const [prev, next] = measure(e.currentTarget)
    resizeTo(prev + step * 32, prev + next)
  }

  return (
    <div
      role="separator"
      aria-orientation={horizontal ? 'vertical' : 'horizontal'}
      aria-label={label}
      title={label}
      tabIndex={0}
      className={`${base} ${s.active}`}
      onPointerDown={onPointerDown}
      onKeyDown={onKeyDown}
    />
  )
}

/** Dvě části vedle sebe uvnitř zóny (program | stavy). */
export function Split({ children }: { children: ReactNode }) {
  return <div className={s.split}>{children}</div>
}

/** Svislý sled bloků uvnitř zóny s jednotnou mezerou. grow = vyplnit zbytek výšky zóny. */
export function Stack({ gap = 20, grow, children }: { gap?: number; grow?: boolean; children: ReactNode }) {
  return <div className={`${s.stack} ${grow ? s.grow : ''}`} style={{ gap }}>{children}</div>
}

/** Část zóny s malým nadpisem a doplňky vpravo (Program, Výstup). */
export function Subsection({ title, extras, children }: { title: string; extras?: ReactNode; children: ReactNode }) {
  return (
    <div className={s.subsection}>
      <div className={s.subhead}>
        <h3>{title}</h3>
        {extras}
      </div>
      {children}
    </div>
  )
}
