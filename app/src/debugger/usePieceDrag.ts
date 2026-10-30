import { useRef, useState, type DragEvent } from 'react'
import type { DebuggerActions, DropTarget, PieceSource } from './types'

/** Je kurzor v horní polovině prvku, nad kterým se táhne? */
export function upperHalf(e: DragEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  return e.clientY - r.top < r.height / 2
}

/**
 * Přetahování dílků ve skládačce. Kam dílek zapadne (mezera), je jen stav zobrazení;
 * teprve puštění zavolá actions.dropPiece.
 */
export function usePieceDrag(actions: DebuggerActions) {
  // Zdroj i cíl v ref: události tahu přicházejí rychleji, než React překreslí.
  // Stav target je jen kopie pro vykreslení mezery.
  const source = useRef<PieceSource | null>(null)
  const shown = useRef<DropTarget | null>(null)
  const [target, setTarget] = useState<DropTarget | null>(null)

  const show = (next: DropTarget | null) => {
    shown.current = next
    setTarget(next)
  }
  const end = () => {
    source.current = null
    show(null)
  }

  /** Props taženého dílku: z krabičky se kopíruje, z plochy přesouvá. */
  const sourceProps = (src: PieceSource) => ({
    draggable: true,
    onDragStart: (e: DragEvent<HTMLElement>) => {
      e.stopPropagation()
      e.dataTransfer.effectAllowed = src.from === 'palette' ? 'copy' : 'move'
      e.dataTransfer.setData('text/plain', '') // Firefox bez dat tah nezačne
      source.current = src
    },
    onDragEnd: end,
  })

  /**
   * Props cíle puštění. pick podle polohy kurzoru vrátí, kam dílek zapadne,
   * nebo null = nechat naposledy ukázané místo (mezera tak neskáče sem a tam).
   */
  const targetProps = (pick: (e: DragEvent<HTMLElement>) => DropTarget | null) => {
    const over = (e: DragEvent<HTMLElement>) => {
      if (!source.current) return
      e.preventDefault() // dragenter i dragover, jinak Chromium puštění odmítne
      e.stopPropagation()
      const next = pick(e)
      const cur = shown.current
      if (next && (next.parentId !== cur?.parentId || next.index !== cur?.index)) show(next)
    }
    return {
      onDragEnter: over,
      onDragOver: over,
      onDrop: (e: DragEvent<HTMLElement>) => {
        e.preventDefault()
        e.stopPropagation()
        if (source.current && shown.current) actions.dropPiece(source.current, shown.current)
        end()
      },
    }
  }

  return { target, sourceProps, targetProps }
}

export type PieceDrag = ReturnType<typeof usePieceDrag>
