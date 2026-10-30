import type { Choice } from '../components/Controls'

/** Mapa textů z cs.ts jako možnosti pro Tabs, Select a ChoicePills. */
export function choices<T extends string>(labels: Record<T, string>): Choice<T>[] {
  return (Object.keys(labels) as T[]).map(value => ({ value, label: labels[value] }))
}
