import type { Recipe } from './types'

// Známé idiomy GNU sedu. Před vydáním je ověřit proti skutečnému sedu (viz brief: každý recept ověřený).
export const recipes: Recipe[] = [
  { id: 'tac', title: 'Obrátit pořadí řádků', script: '1!G;h;$!d' },
  { id: 'count', title: 'Spočítat řádky', script: '$=' },
  { id: 'blank', title: 'Smazat prázdné řádky', script: '/^$/d' },
  { id: 'trim', title: 'Odstranit mezery na začátku řádku', script: 's/^[ \\t]*//' },
  { id: 'double', title: 'Prázdný řádek za každým řádkem', script: 'G' },
  { id: 'join', title: 'Spojit každé dva řádky', script: '$!N;s/\\n/ /' },
]
