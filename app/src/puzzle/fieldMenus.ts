/**
 * s flags the puzzle offers, in the order they are written: e before p, so p prints the command's output (I and M
 * are the same as i and m; w needs a file).
 */
export const FLAGS = ["g", "i", "m", "e", "p"] as const;

/** Flags of a /regex/ address, only in upper case: /re/i would be the command i. */
export const ADDRESS_FLAGS = ["I", "M"] as const;

/** One flag the puzzle offers. */
export type Flag = (typeof FLAGS | typeof ADDRESS_FLAGS)[number];

/** Occurrence number as sed takes it: no leading zeros, and 0 (which sed rejects) means none. */
const occurrence = (digits: string) => digits.replace(/^0+/, "");

/**
 * Splits a flags text of s, or of an `address`, into the offered flags and the occurrence number (an address has none);
 * other characters are dropped.
 */
export function parseFlags(text: string, address = false): { flags: Flag[]; nth: string } {
	const letters = text.replace(/[IM]/g, (c) => c.toLowerCase());
	const offered: readonly Flag[] = address ? ADDRESS_FLAGS : FLAGS;
	return {
		flags: offered.filter((f) => letters.includes(f.toLowerCase())),
		nth: address ? "" : occurrence(text.replace(/\D/g, "")),
	};
}

/** Flags text: each flag once in the order of FLAGS or ADDRESS_FLAGS, then the occurrence number. */
export const formatFlags = (flags: readonly Flag[], nth: string) =>
	[...FLAGS, ...ADDRESS_FLAGS].filter((f) => flags.includes(f)).join("") + occurrence(nth.replace(/\D/g, ""));

/** Blockly dropdown options ([text, value]) of the values, each once; the current value stays even when it is gone. */
export function menuOptions(values: readonly string[], current: string): [string, string][] {
	const all = new Set([...values, current]);
	all.delete("");
	return [...all].map((v) => [v, v]);
}
