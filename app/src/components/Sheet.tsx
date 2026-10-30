import { useEffect, useRef, type ReactNode } from 'react'
import { IconButton } from './Controls'
import s from './Sheet.module.css'

type SheetProps = {
  open: boolean
  label: string
  onClose?: () => void
  /** large = skládačka přes skoro celé okno, small = krátký obsah (O programu). */
  size?: 'large' | 'small'
  children: ReactNode
}

/** Modální okno nad rozmazaným pozadím. Nativní <dialog>, Esc zavře. */
export function Sheet({ open, label, onClose, size = 'large', children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null)

  // <dialog> se otevírá imperativně; tady se jen srovná s prop open.
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={ref}
      className={`${s.sheet} ${s[size]}`}
      aria-label={label}
      onCancel={e => {
        // Esc: o zavření rozhoduje stav, ne prohlížeč
        e.preventDefault()
        onClose?.()
      }}
      // Prohlížeč může dialog zavřít i sám (druhé Esc); stav se pak musí dozvědět.
      onClose={() => {
        if (open) onClose?.()
      }}
    >
      {open && children}
    </dialog>
  )
}

type SheetCardProps = { title: string; closeLabel: string; onClose?: () => void; children: ReactNode }

/** Obsah malého okna: nadpis s křížkem a text pod ním. */
export function SheetCard({ title, closeLabel, onClose, children }: SheetCardProps) {
  return (
    <div className={s.card}>
      <header className={s.cardHead}>
        <h2>{title}</h2>
        <IconButton icon="close" label={closeLabel} shortcut="Esc" onClick={onClose} />
      </header>
      <div className={s.cardBody}>{children}</div>
    </div>
  )
}
