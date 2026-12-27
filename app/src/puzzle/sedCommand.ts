import { splitCommand, type ShellError } from "../shared/sed/shell";

/** sed options the puzzle can set: -n (quiet) and -E (extended regular expressions). */
export type PuzzleOptions = { quiet: boolean; extended: boolean };

/** Why a command cannot go to the puzzle: an option it cannot set, no script, or a shell refusal (shell.ts). */
export type CommandRefusal = "option" | "noScript" | Exclude<ShellError, "notSed" | "empty">;

/** A command line taken apart for the puzzle; `option` names the refused option, `dropped` the options left out. */
export type ParsedCommand =
	| { script: string; options: PuzzleOptions; dropped?: string[] }
	| { refusal: "option"; option: string }
	| { refusal: Exclude<CommandRefusal, "option"> };

/** Long options the puzzle can set, by the short option they stand for. */
const LONG: Record<string, string> = { "--quiet": "n", "--silent": "n", "--regexp-extended": "E" };

/** sed takes a comment that starts with #n at the very start of the script for -n, whatever follows on the line. */
const quietComment = (script: string) => script.startsWith("#n");

/** Options left out of the puzzle: they do not change what the script does to a line (-s treats each file apart: its line numbers and $; the puzzle's command runs on one file). */
const DROPPED = new Set(["-s", "-u", "--separate", "--unbuffered", "--debug"]);

/**
 * The script and options of a sed command line. File arguments are dropped: the puzzle runs on the debugger's tabs.
 * A line that does not start with `sed` is taken as a bare script. #n at the start of the script sets -n too.
 */
export function parseCommand(line: string): ParsedCommand {
	const trimmed = line.trim();
	if (!trimmed) return { refusal: "noScript" };
	// a bare script is kept as written: blanks may matter (#n counts only at the very start, a text keeps its blanks)
	if (!/^sed(\s|$)/.test(trimmed)) return { script: line, options: { quiet: quietComment(line), extended: false } };
	const split = splitCommand(trimmed);
	if ("error" in split)
		return { refusal: split.error === "empty" || split.error === "notSed" ? "noScript" : split.error };
	const options: PuzzleOptions = { quiet: false, extended: false };
	const scripts: string[] = [];
	const dropped: string[] = [];
	const drop = (option: string) => dropped.includes(option) || dropped.push(option);
	let script: string | undefined;
	const args = split.args;
	for (let i = 0; i < args.length; i++) {
		const arg = args[i];
		if (arg === "--") {
			if (!scripts.length) script ??= args[i + 1];
			break;
		}
		if (arg.startsWith("--expression=")) scripts.push(arg.slice("--expression=".length));
		else if (arg === "--expression") scripts.push(args[++i] ?? "");
		else if (DROPPED.has(arg)) drop(arg);
		else if (arg.startsWith("--")) {
			const short = LONG[arg];
			if (!short) return { refusal: "option", option: arg };
			if (short === "n") options.quiet = true;
			else options.extended = true;
		} else if (arg.startsWith("-") && arg.length > 1) {
			// A cluster of short options; e takes the rest of the cluster or the next argument as a script.
			for (let j = 1; j < arg.length; j++) {
				const c = arg[j];
				if (DROPPED.has(`-${c}`)) drop(`-${c}`);
				else if (c === "n") options.quiet = true;
				else if (c === "E" || c === "r") options.extended = true;
				else if (c === "e") {
					scripts.push(j + 1 < arg.length ? arg.slice(j + 1) : (args[++i] ?? ""));
					break;
				} else return { refusal: "option", option: `-${c}` };
			}
		} else if (!scripts.length) script ??= arg;
	}
	if (scripts.length) script = scripts.join("\n");
	if (script === undefined) return { refusal: "noScript" };
	options.quiet ||= quietComment(script);
	return dropped.length ? { script, options, dropped } : { script, options };
}
