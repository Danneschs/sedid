import type { HTMLAttributes, KeyboardEvent, PointerEvent, ReactNode } from 'react'
import s from './Layout.module.css'

/** App window: navigation on top, the current section fills the rest. The window itself never scrolls. */
export function Frame({ nav, children }: { nav: ReactNode; children: ReactNode }) {
  return (
    <div className={s.frame}>
      {nav}
      <div className={s.section}>{children}</div>
    </div>
  )
}

/** The debugger section: bar on top, zone columns below it. The page doesn't scroll, the zones do. */
export function Shell({ top, children }: { top: ReactNode; children: ReactNode }) {
  return (
    <div className={s.shell}>
      <div className={s.top}>{top}</div>
      {children}
    </div>
  )
}

/** Row of zone columns, the main page content. Splitters sit between the columns. */
export function Columns({ children }: { children: ReactNode }) {
  return <main className={s.columns}>{children}</main>
}

/** Column of zones stacked vertically. grow = width relative to the other columns. */
export function Column({ grow, children }: { grow: number; children: ReactNode }) {
  return <div className={s.column} style={{ flexGrow: grow }}>{children}</div>
}

/** Side of a zone where a dragged zone would land. */
export type DropSide = 'before' | 'after' | 'left' | 'right'

type ZoneSlotProps = HTMLAttributes<HTMLDivElement> & {
  /** Relative height in the column; without it (collapsed zone) the slot only has its content's height. */
  grow?: number
  /** Where a dragged zone would land; a dashed area is shown. */
  drop?: DropSide | null
}

/** Slot for one zone in a column. Accepts a dropped zone. */
export function ZoneSlot({ grow, drop, children, ...rest }: ZoneSlotProps) {
  return (
    <div className={`${s.slot} ${grow === undefined ? s.fixed : ''}`} style={{ flexGrow: grow }} {...rest}>
      {children}
      {drop && <div className={`${s.drop} ${s[drop]}`} />}
    </div>
  )
}

type SplitterProps = {
  /** columns = handle between columns (dragged sideways), rows = between stacked zones. */
  direction: 'columns' | 'rows'
  label: string
  /** New share of the previous neighbor in the size of both neighbors (0–1). */
  onResize?: (share: number) => void
  /** No handle, just a gap (nothing to resize next to a collapsed zone). */
  disabled?: boolean
  /** Minimum neighbor size in px; defaults to --min-column for columns. */
  min?: number
}

const KEY_STEP: Record<string, number> = { ArrowLeft: -1, ArrowUp: -1, ArrowRight: 1, ArrowDown: 1 }

/** Minimum column width from the token, so CSS and the splitter agree. */
const minColumn = () => parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--min-column')) || 330

/** Handle between two neighboring elements (previous and next). Works with mouse and arrow keys. */
export function Splitter({ direction, label, onResize, disabled, min }: SplitterProps) {
  const horizontal = direction === 'columns'
  const base = `${s.splitter} ${horizontal ? s.betweenColumns : s.betweenRows}`
  if (disabled || !onResize) return <div className={base} aria-hidden="true" />

  // Sizes of both neighbors in px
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

/** Two parts side by side inside a zone (program | states). */
export function Split({ children }: { children: ReactNode }) {
  return <div className={s.split}>{children}</div>
}

/** Vertical sequence of blocks inside a zone with a uniform gap. grow = fill the rest of the zone height. */
export function Stack({ gap = 20, grow, children }: { gap?: number; grow?: boolean; children: ReactNode }) {
  return <div className={`${s.stack} ${grow ? s.grow : ''}`} style={{ gap }}>{children}</div>
}

/** Part of a zone with a small heading and extras on the right (Program, Output). */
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
