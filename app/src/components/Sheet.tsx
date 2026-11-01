import { useEffect, useRef, type ReactNode } from 'react'
import { IconButton } from './Controls'
import s from './Sheet.module.css'

type SheetProps = {
  open: boolean
  label: string
  onClose?: () => void
  /** large = puzzle over almost the whole window, small = short content (About). */
  size?: 'large' | 'small'
  children: ReactNode
}

/** Modal window over a blurred background. Native <dialog>, Esc closes it. */
export function Sheet({ open, label, onClose, size = 'large', children }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null)

  // <dialog> opens imperatively; here it is only synced with the open prop.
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
        // Esc: the state decides about closing, not the browser
        e.preventDefault()
        onClose?.()
      }}
      // The browser may close the dialog by itself (second Esc); the state must then learn about it.
      onClose={() => {
        if (open) onClose?.()
      }}
    >
      {open && children}
    </dialog>
  )
}

type SheetCardProps = { title: string; closeLabel: string; onClose?: () => void; children: ReactNode }

/** Content of a small window: heading with a close button and text below it. */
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
