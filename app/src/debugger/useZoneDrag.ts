import { useRef, useState, type DragEvent } from 'react'
import type { DebuggerActions, ZoneId, ZoneSide } from './types'

/** Kam by zapadla zóna podle polohy kurzoru nad cílem: kraje = nový sloupec, jinak nad/pod. */
function sideAt(e: DragEvent<HTMLElement>): ZoneSide {
  const r = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width
  if (x < 0.25) return 'left'
  if (x > 0.75) return 'right'
  return e.clientY - r.top < r.height / 2 ? 'before' : 'after'
}

type ZoneTarget = { zone: ZoneId; side: ZoneSide }

/**
 * Přetahování zón za hlavičku. Kam zóna zapadne, je jen stav zobrazení;
 * teprve puštění zavolá actions.moveZone.
 */
export function useZoneDrag(actions: DebuggerActions) {
  // Tažená zóna i cíl v ref: události tahu přicházejí rychleji, než React překreslí.
  // Stav target je jen kopie pro vykreslení čárkované plochy.
  const dragging = useRef<ZoneId | null>(null)
  const shown = useRef<ZoneTarget | null>(null)
  const [target, setTarget] = useState<ZoneTarget | null>(null)

  const show = (next: ZoneTarget | null) => {
    shown.current = next
    setTarget(next)
  }
  const end = () => {
    dragging.current = null
    show(null)
  }

  /** Props hlavičky zóny: začátek tahu. */
  const headProps = (zone: ZoneId) => ({
    draggable: true,
    onDragStart: (e: DragEvent<HTMLElement>) => {
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', zone) // Firefox bez dat tah nezačne
      dragging.current = zone
    },
    onDragEnd: end,
  })

  /** Props místa zóny: cíl puštění. Reaguje jen na tah zóny, ne na jiné tažené věci. */
  const slotProps = (zone: ZoneId) => {
    const over = (e: DragEvent<HTMLElement>) => {
      if (!dragging.current || dragging.current === zone) return
      e.preventDefault() // dragenter i dragover, jinak Chromium puštění odmítne
      const side = sideAt(e)
      if (shown.current?.zone !== zone || shown.current.side !== side) show({ zone, side })
    }
    return {
      onDragEnter: over,
      onDragOver: over,
      onDragLeave: (e: DragEvent<HTMLElement>) => {
        if (shown.current?.zone === zone && !e.currentTarget.contains(e.relatedTarget as Node | null)) show(null)
      },
      onDrop: (e: DragEvent<HTMLElement>) => {
        e.preventDefault()
        const to = shown.current
        if (dragging.current && to) actions.moveZone(dragging.current, to.zone, to.side)
        end()
      },
    }
  }

  return { target, headProps, slotProps }
}
