import { buildRecording } from "./recording";
import { STEP_LIMIT, runSed, type SedResult } from "./runSed";
import { splitCommand, type ShellError } from "./shell";
import { parseTrace } from "./trace";
import type { Recording, SedFile } from "./types";

/** A command line run through sed. recording is null when sed stopped before running (bad script, --help). */
export type Recorded = { refusal: ShellError } | { sed: SedResult; recording: Recording | null };

/** Splits the line, runs sed on the files with STEP_LIMIT and builds the steps; after-files are the run's unless tooLarge. */
export async function record(command: string, files: SedFile[]): Promise<Recorded> {
	const split = splitCommand(command);
	if ("error" in split) return { refusal: split.error };
	const sed = await runSed(split.args, files, { limit: STEP_LIMIT });
	const trace = parseTrace(sed.stream);
	return { sed, recording: trace && buildRecording(trace, files, sed.tooLarge ? files : sed.files) };
}
