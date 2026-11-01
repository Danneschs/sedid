import type { Recipe } from './types'

/** Well-known GNU sed idioms. Verify them against real sed before release (see brief: every recipe verified). */
export const recipes: Recipe[] = [
  { id: 'tac', title: 'Obrátit pořadí řádků', script: '1!G;h;$!d' },
  { id: 'count', title: 'Spočítat řádky', script: '$=' },
  { id: 'blank', title: 'Smazat prázdné řádky', script: '/^$/d' },
  { id: 'trim', title: 'Odstranit mezery na začátku řádku', script: 's/^[ \\t]*//' },
  { id: 'double', title: 'Prázdný řádek za každým řádkem', script: 'G' },
  { id: 'join', title: 'Spojit každé dva řádky', script: '$!N;s/\\n/ /' },
]
