import { buildRecording } from "./recording";
import { STEP_LIMIT, runSed, type SedResult } from "./runSed";
import { splitCommand, type ShellError } from "./shell";
import { parseTrace } from "./trace";
import type { Recording, SedFile } from "./types";

/** A command line run through sed. recording is null when sed stopped before running (bad script, --help). */
export type Recorded = { refusal: ShellError } | { sed: SedResult; recording: Recording | null };

/**
 * sed's arguments ask for extended regexes: -E, -r, --regexp-extended, or E/r in a short-option cluster such as -nE.
 * In a cluster, e, f, l and i take the rest as their value (-es/E/x/ is a script), and -e, -f, -l take the next word.
 */
export function isExtended(args: string[]): boolean {
	for (let k = 0; k < args.length; k++) {
		const a = args[k];
		if (a === "--") return false;
		if (a === "--regexp-extended") return true;
		if (!/^-[a-zA-Z]/.test(a)) continue;
		for (const c of a.slice(1)) {
			if (c === "E" || c === "r") return true;
			if ("efli".includes(c)) {
				if (a.endsWith(c) && c !== "i") k++; // its value is the next word
				break;
			}
		}
	}
	return false;
}

/** Splits the line, runs sed on the files with STEP_LIMIT and builds the steps; after-files are the run's unless tooLarge. */
export async function record(command: string, files: SedFile[]): Promise<Recorded> {
	const split = splitCommand(command);
	if ("error" in split) return { refusal: split.error };
	const sed = await runSed(split.args, files, { limit: STEP_LIMIT });
	const trace = parseTrace(sed.stream);
	return {
		sed,
		recording: trace && buildRecording(trace, files, sed.tooLarge ? files : sed.files, isExtended(split.args)),
	};
}
