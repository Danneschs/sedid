// Pure UI state updates: zone layout and the puzzle piece tree.
// No React and no texts, so they can be checked standalone (model.check.ts).
import type { DropTarget, Layout, PuzzleNode, ZoneId, ZoneSide } from './types'

// ---------- Zone layout ----------

/** Moves a zone above/below another zone, or into a new column next to it. An emptied column disappears. */
export function moveZone(layout: Layout, zone: ZoneId, target: ZoneId, side: ZoneSide): Layout {
  if (zone === target) return layout
  const without = layout.columns.map(c => c.filter(z => z !== zone))
  let widths = layout.widths.filter((_, i) => without[i].length > 0)
  let columns = without.filter(c => c.length > 0)

  const col = columns.findIndex(c => c.includes(target))
  if (side === 'left' || side === 'right') {
    const at = side === 'left' ? col : col + 1
    columns = columns.toSpliced(at, 0, [zone])
    widths = widths.toSpliced(at, 0, 1)
  } else {
    const row = columns[col].indexOf(target) + (side === 'after' ? 1 : 0)
    columns = columns.with(col, columns[col].toSpliced(row, 0, zone))
  }
  return { ...layout, columns, widths }
}

// ---------- Piece tree ----------

/** A piece found in the tree, with its parent, sibling list and position. */
export type Located = { node: PuzzleNode; parentId: string | null; siblings: PuzzleNode[]; index: number }

/** Finds a piece in the tree together with its parent and position among siblings. */
export function locate(nodes: PuzzleNode[], id: string | null, parentId: string | null = null): Located | undefined {
  if (id === null) return undefined
  for (const [index, node] of nodes.entries()) {
    if (node.id === id) return { node, parentId, siblings: nodes, index }
    const inner = node.children && locate(node.children, id, node.id)
    if (inner) return inner
  }
}

/** Changes one piece (anywhere in the tree). */
export function updateNode(nodes: PuzzleNode[], id: string, change: (node: PuzzleNode) => PuzzleNode): PuzzleNode[] {
  return nodes.map(n => {
    if (n.id === id) return change(n)
    return n.children ? { ...n, children: updateNode(n.children, id, change) } : n
  })
}

/** Removes a piece, including its contents, anywhere in the tree. */
export function removeNode(nodes: PuzzleNode[], id: string): PuzzleNode[] {
  return nodes
    .filter(n => n.id !== id)
    .map(n => (n.children ? { ...n, children: removeNode(n.children, id) } : n))
}

/** Inserts a piece at the target position on the canvas or in a block. */
export function insertNode(nodes: PuzzleNode[], target: DropTarget, node: PuzzleNode): PuzzleNode[] {
  if (target.parentId === null) return nodes.toSpliced(target.index, 0, node)
  return updateNode(nodes, target.parentId, parent => ({
    ...parent,
    children: (parent.children ?? []).toSpliced(target.index, 0, node),
  }))
}

/** Is id this piece, or does it lie inside it? */
function contains(node: PuzzleNode, id: string): boolean {
  return node.id === id || (node.children ?? []).some(child => contains(child, id))
}

/**
 * Moves a piece to the target. The target index applies to the tree BEFORE the piece is removed (as the gap shows it while dragging).
 * A block can't be inserted into itself.
 */
export function moveNode(nodes: PuzzleNode[], id: string, target: DropTarget): PuzzleNode[] {
  const found = locate(nodes, id)
  if (!found) return nodes
  if (target.parentId !== null && contains(found.node, target.parentId)) return nodes
  // Removing the piece shifts the positions after it in the same list by one
  const index = target.parentId === found.parentId && target.index > found.index ? target.index - 1 : target.index
  return insertNode(removeNode(nodes, id), { parentId: target.parentId, index }, found.node)
}

/** Shifts a piece among its siblings one place up (-1) or down (1). */
export function shiftNode(nodes: PuzzleNode[], id: string, direction: -1 | 1): PuzzleNode[] {
  const found = locate(nodes, id)
  if (!found) return nodes
  const next = found.index + direction
  if (next < 0 || next >= found.siblings.length) return nodes
  return moveNode(nodes, id, { parentId: found.parentId, index: direction < 0 ? next : next + 1 })
}

/** Copy of a piece including its contents, each with a new id. */
export function cloneNode(node: PuzzleNode, newId: () => string): PuzzleNode {
  return { ...node, id: newId(), children: node.children?.map(child => cloneNode(child, newId)) }
}

// ---------- Pieces → script text ----------

/** Writes pieces as a sed script, one command per line, block contents indented. */
export function toScript(nodes: PuzzleNode[], indent = ''): string {
  return nodes.map(n => indent + pieceToText(n, indent)).join('\n')
}

function pieceToText(n: PuzzleNode, indent: string): string {
  const addr = n.addressKind === 'all' ? '' : n.address
  const [a = '', b = '', c = ''] = n.args
  switch (n.command) {
    case '{': {
      const inner = toScript(n.children ?? [], indent + '  ')
      return inner ? `${addr}{\n${inner}\n${indent}}` : `${addr}{\n${indent}}`
    }
    case 's':
      return `${addr}s/${a}/${b}/${c}`
    case 'y':
      return `${addr}y/${a}/${b}/`
    case ':':
      return `:${a}` // a label has no address
    case '#':
      return `#${a}`
    default:
      return a ? `${addr}${n.command} ${a}` : `${addr}${n.command}`
  }
}
