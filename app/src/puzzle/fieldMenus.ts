/**
 * s flags the puzzle offers, in the order they are written: e before p, so p prints the command's output (I and M
 * are the same as i and m; w needs a file).
 */
export const FLAGS = ["g", "i", "m", "e", "p"] as const;

/** One s flag the puzzle offers. */
export type Flag = (typeof FLAGS)[number];

/** Occurrence number as sed takes it: no leading zeros, and 0 (which sed rejects) means none. */
const occurrence = (digits: string) => digits.replace(/^0+/, "");

/** Splits an s flags text into the offered flags and the occurrence number; other characters are dropped. */
export function parseFlags(text: string): { flags: Flag[]; nth: string } {
	const letters = text.replace(/[IM]/g, (c) => c.toLowerCase());
	return {
		flags: FLAGS.filter((f) => letters.includes(f)),
		nth: occurrence(text.replace(/\D/g, "")),
	};
}

/** s flags text: each flag once in FLAGS order, then the occurrence number. */
export const formatFlags = (flags: readonly Flag[], nth: string) =>
	FLAGS.filter((f) => flags.includes(f)).join("") + occurrence(nth.replace(/\D/g, ""));

/** Blockly dropdown options ([text, value]) of the values, each once; the current value stays even when it is gone. */
export function menuOptions(values: readonly string[], current: string): [string, string][] {
	const all = new Set([...values, current]);
	all.delete("");
	return [...all].map((v) => [v, v]);
}
