// Čisté úpravy stavu rozhraní: rozložení zón a strom dílků skládačky.
// Bez Reactu a bez textů, aby šly ověřit samostatně (model.check.ts).
import type { DropTarget, Layout, PuzzleNode, ZoneId, ZoneSide } from './types'

// ---------- Rozložení zón ----------

/** Přesune zónu nad/pod jinou zónu, nebo do nového sloupce vedle ní. Prázdný sloupec zmizí. */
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

// ---------- Strom dílků ----------

export type Located = { node: PuzzleNode; parentId: string | null; siblings: PuzzleNode[]; index: number }

/** Najde dílek ve stromu i s rodičem a pozicí mezi sourozenci. */
export function locate(nodes: PuzzleNode[], id: string | null, parentId: string | null = null): Located | undefined {
  if (id === null) return undefined
  for (const [index, node] of nodes.entries()) {
    if (node.id === id) return { node, parentId, siblings: nodes, index }
    const inner = node.children && locate(node.children, id, node.id)
    if (inner) return inner
  }
}

/** Změní jeden dílek (kdekoli ve stromu). */
export function updateNode(nodes: PuzzleNode[], id: string, change: (node: PuzzleNode) => PuzzleNode): PuzzleNode[] {
  return nodes.map(n => {
    if (n.id === id) return change(n)
    return n.children ? { ...n, children: updateNode(n.children, id, change) } : n
  })
}

export function removeNode(nodes: PuzzleNode[], id: string): PuzzleNode[] {
  return nodes
    .filter(n => n.id !== id)
    .map(n => (n.children ? { ...n, children: removeNode(n.children, id) } : n))
}

export function insertNode(nodes: PuzzleNode[], target: DropTarget, node: PuzzleNode): PuzzleNode[] {
  if (target.parentId === null) return nodes.toSpliced(target.index, 0, node)
  return updateNode(nodes, target.parentId, parent => ({
    ...parent,
    children: (parent.children ?? []).toSpliced(target.index, 0, node),
  }))
}

/** Je id tenhle dílek, nebo leží uvnitř něj? */
function contains(node: PuzzleNode, id: string): boolean {
  return node.id === id || (node.children ?? []).some(child => contains(child, id))
}

/**
 * Přesune dílek na cíl. Index cíle platí pro strom PŘED vyjmutím dílku (tak ho ukazuje mezera při tažení).
 * Blok nejde vložit sám do sebe.
 */
export function moveNode(nodes: PuzzleNode[], id: string, target: DropTarget): PuzzleNode[] {
  const found = locate(nodes, id)
  if (!found) return nodes
  if (target.parentId !== null && contains(found.node, target.parentId)) return nodes
  // Vyjmutím dílku se pozice za ním ve stejném seznamu posunou o jednu
  const index = target.parentId === found.parentId && target.index > found.index ? target.index - 1 : target.index
  return insertNode(removeNode(nodes, id), { parentId: target.parentId, index }, found.node)
}

/** Posune dílek mezi sourozenci o jedno místo nahoru (-1) nebo dolů (1). */
export function shiftNode(nodes: PuzzleNode[], id: string, direction: -1 | 1): PuzzleNode[] {
  const found = locate(nodes, id)
  if (!found) return nodes
  const next = found.index + direction
  if (next < 0 || next >= found.siblings.length) return nodes
  return moveNode(nodes, id, { parentId: found.parentId, index: direction < 0 ? next : next + 1 })
}

/** Kopie dílku i s obsahem, každý s novým id. */
export function cloneNode(node: PuzzleNode, newId: () => string): PuzzleNode {
  return { ...node, id: newId(), children: node.children?.map(child => cloneNode(child, newId)) }
}

// ---------- Dílky → text skriptu ----------

/** Zapíše dílky jako skript sedu, jeden příkaz na řádek, obsah bloků odsazený. */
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
      return `:${a}` // návěští nemá adresu
    case '#':
      return `#${a}`
    default:
      return a ? `${addr}${n.command} ${a}` : `${addr}${n.command}`
  }
}
