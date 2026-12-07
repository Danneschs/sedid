import { buildRecording } from "../src/shared/sed/recording";
import { runSed } from "../src/shared/sed/runSed";
import { parseTrace } from "../src/shared/sed/trace";
import type { Recording } from "../src/shared/sed/types";

/** Test helper: runs real sed on the given files (name to text) and builds the recording. */
export async function recordArgs(args: string[], files: Record<string, string>, limit?: number): Promise<Recording> {
	const before = Object.entries(files).map(([name, text]) => ({ name, text }));
	const r = await runSed(args, before, { limit });
	const trace = parseTrace(r.stream);
	if (!trace) throw new Error(`no trace: ${r.stderr}`);
	return buildRecording(trace, before, r.files);
}
