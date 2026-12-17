import type { GuideLocation, RefTopic } from "./types";

/** Reference topics in display order. */
export const REF_TOPICS: RefTopic[] = ["prepinace", "adresy", "prikazy", "s", "regex"];

/** The part of the path after /guide/; null = unknown (the page redirects to lesson 1). */
export function parseGuidePath(rest: string, lessons: number): GuideLocation | null {
	const [kind, id, ...extra] = rest.split("/");
	if (extra.length > 0 || id === undefined) return null;
	if (kind === "lekce" && /^[1-9]\d*$/.test(id) && Number(id) <= lessons) return { lesson: Number(id) };
	const topic = REF_TOPICS.find((t) => t === id);
	return kind === "prirucka" && topic ? { topic } : null;
}
