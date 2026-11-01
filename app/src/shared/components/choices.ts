import type { Choice } from "./Controls";

/** Map of texts from cs.ts as options for Tabs, Select and ChoicePills. */
export function choices<T extends string>(labels: Record<T, string>): Choice<T>[] {
	return (Object.keys(labels) as T[]).map((value) => ({ value, label: labels[value] }));
}
