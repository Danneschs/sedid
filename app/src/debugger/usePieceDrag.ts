import { useRef, useState, type DragEvent } from 'react'
import type { DebuggerActions, DropTarget, PieceSource } from './types'

/** Is the cursor in the upper half of the element being dragged over? */
export function upperHalf(e: DragEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  return e.clientY - r.top < r.height / 2
}

/**
 * Dragging pieces in the puzzle. Where a piece lands (the gap) is only view state;
 * only the drop calls actions.dropPiece.
 */
export function usePieceDrag(actions: DebuggerActions) {
  // Source and target in refs: drag events arrive faster than React re-renders.
  // The target state is only a copy for rendering the gap.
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

  /** Props of a dragged piece: copied from the palette, moved from the canvas. */
  const sourceProps = (src: PieceSource) => ({
    draggable: true,
    onDragStart: (e: DragEvent<HTMLElement>) => {
      e.stopPropagation()
      e.dataTransfer.effectAllowed = src.from === 'palette' ? 'copy' : 'move'
      e.dataTransfer.setData('text/plain', '') // Firefox won't start a drag without data
      source.current = src
    },
    onDragEnd: end,
  })

  /**
   * Props of a drop target. pick returns, from the cursor position, where the piece lands,
   * or null = keep the last shown place (so the gap doesn't jump back and forth).
   */
  const targetProps = (pick: (e: DragEvent<HTMLElement>) => DropTarget | null) => {
    const over = (e: DragEvent<HTMLElement>) => {
      if (!source.current) return
      e.preventDefault() // both dragenter and dragover, otherwise Chromium refuses the drop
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

/** Drag state and prop factories returned by usePieceDrag. */
export type PieceDrag = ReturnType<typeof usePieceDrag>
