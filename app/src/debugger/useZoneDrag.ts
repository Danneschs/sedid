import { useRef, useState, type DragEvent } from 'react'
import type { DebuggerActions, ZoneId, ZoneSide } from './types'

/** Where a zone would land by the cursor position over the target: edges = new column, otherwise above/below. */
function sideAt(e: DragEvent<HTMLElement>): ZoneSide {
  const r = e.currentTarget.getBoundingClientRect()
  const x = (e.clientX - r.left) / r.width
  if (x < 0.25) return 'left'
  if (x > 0.75) return 'right'
  return e.clientY - r.top < r.height / 2 ? 'before' : 'after'
}

type ZoneTarget = { zone: ZoneId; side: ZoneSide }

/**
 * Dragging zones by their header. Where a zone lands is only view state;
 * only the drop calls actions.moveZone.
 */
export function useZoneDrag(actions: DebuggerActions) {
  // Dragged zone and target in refs: drag events arrive faster than React re-renders.
  // The target state is only a copy for rendering the dashed area.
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

  /** Props of a zone header: drag start. */
  const headProps = (zone: ZoneId) => ({
    draggable: true,
    onDragStart: (e: DragEvent<HTMLElement>) => {
      e.dataTransfer.effectAllowed = 'move'
      e.dataTransfer.setData('text/plain', zone) // Firefox won't start a drag without data
      dragging.current = zone
    },
    onDragEnd: end,
  })

  /** Props of a zone slot: drop target. Reacts only to zone drags, not to other dragged things. */
  const slotProps = (zone: ZoneId) => {
    const over = (e: DragEvent<HTMLElement>) => {
      if (!dragging.current || dragging.current === zone) return
      e.preventDefault() // both dragenter and dragover, otherwise Chromium refuses the drop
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
