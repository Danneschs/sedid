import { cs } from "../../cs";

/** Command group; in the puzzle each has its own color (--g-*) and a name in cs.puzzle.groups. */
export type Group = "edit" | "print" | "hold" | "flow" | "jump" | "file" | "struct";

/** Contents of the piece palette: sed commands by group, in display order. */
export const palette = {
	edit: ["s", "y", "a", "i", "c"],
	print: ["p", "P", "l", "="],
	hold: ["h", "H", "g", "G", "x"],
	flow: ["n", "N", "d", "D", "q", "Q", "z"],
	jump: ["b", "t", "T", ":"],
	file: ["r", "R", "w", "W", "e"],
	struct: ["{", "#"],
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
/** Short Czech name of a command. */
export const commandName = (command: Command) => cs.commands[command][0];
/** What the command does (lowercase, written after the command code). */
export const commandExplain = (command: Command) => cs.commands[command][1];
/** Labels of the command's parameters; empty for commands without parameters. */
export const commandArgs = (command: Command) => cs.argLabels[command] ?? [];
