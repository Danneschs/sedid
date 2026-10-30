import type { Group } from '../components/puzzle/Puzzle'
import { cs } from '../cs'

/** Obsah krabičky dílků: příkazy sedu po skupinách, v pořadí zobrazení. */
export const palette = {
  edit: ['s', 'y', 'a', 'i', 'c'],
  print: ['p', 'P', 'l', '='],
  hold: ['h', 'H', 'g', 'G', 'x'],
  flow: ['n', 'N', 'd', 'D', 'q', 'Q', 'z'],
  jump: ['b', 't', 'T', ':'],
  file: ['r', 'R', 'w', 'W', 'e'],
  struct: ['{', '#'],
} as const satisfies Record<Group, readonly string[]>

/** Jednopísmenný příkaz sedu. */
export type Command = (typeof palette)[Group][number]

export const groups = Object.keys(palette) as Group[]

const groupByCommand = Object.fromEntries(
  groups.flatMap(g => palette[g].map(cmd => [cmd, g])),
) as Record<Command, Group>

export const groupOf = (command: Command) => groupByCommand[command]
export const commandName = (command: Command) => cs.commands[command][0]
export const commandExplain = (command: Command) => cs.commands[command][1]
export const commandArgs = (command: Command) => cs.argLabels[command] ?? []
