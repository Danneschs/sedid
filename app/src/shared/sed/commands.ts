import type { Texts } from "../../cs";

/** Command group; in the puzzle each has its own color (--g-*) and a name in puzzle.groups of the texts. */
export type Group = "edit" | "print" | "hold" | "flow" | "jump" | "file" | "struct";

/**
 * All 34 commands of GNU sed 4.9 by group, in display order.
 * The closing } is not a command of its own: it belongs to {, which writes it.
 */
export const palette = {
	edit: ["s", "y", "a", "i", "c"],
	print: ["p", "P", "l", "=", "F"],
	hold: ["h", "H", "g", "G", "x"],
	flow: ["n", "N", "d", "D", "q", "Q", "z"],
	jump: ["b", "t", "T", ":"],
	file: ["r", "R", "w", "W", "e"],
	struct: ["{", "#", "v"],
} as const satisfies Record<Group, readonly string[]>;

/** Single-character sed command. */
export type Command = (typeof palette)[Group][number];

/** Palette groups in display order. */
export const groups = Object.keys(palette) as Group[];

const groupByCommand = Object.fromEntries(groups.flatMap((g) => palette[g].map((cmd) => [cmd, g]))) as Record<
	Command,
	Group
>;

/** Palette group of a command. */
export const groupOf = (command: Command) => groupByCommand[command];
/** Short name of a command in the language of `t`. */
export const commandName = (command: Command, t: Texts) => t.commands[command][0];
/** What the command does in the language of `t` (lowercase, written after the command code). */
export const commandExplain = (command: Command, t: Texts) => t.commands[command][1];
