import createSed from "./sed.mjs";
import type { SedFile } from "./types";

/** Step limit passed to the sed trace (SED_TRACE); sed exits with status 4 when it is reached. */
export const STEP_LIMIT = 20_000;
/** Largest stdout (trace included) kept in memory, in bytes. */
export const STDOUT_CAP = 32 * 1024 * 1024;

/** Outcome of one sed run. */
export type SedResult = {
	/** Exit status (ExitStatus.status when sed calls exit()). */
	status: number;
	/** stdout as UTF-8: sed's output interleaved with trace records. */
	stream: string;
	/** sed's stderr; empty when tooLarge (the cut makes sed report a write error of its own). */
	stderr: string;
	/** Regular files in /work after the run, sorted by name. */
	files: SedFile[];
	/** stdout passed the cap and the run was cut. */
	tooLarge: boolean;
};

/** Thrown from the stdout callback to abort sed once the cap is passed. */
class CapError extends Error {}

/** Runs sed with the trace in a fresh instance (one per run); `files` are written to /work first. */
export async function runSed(
	args: string[],
	files: SedFile[],
	options: { limit?: number; cap?: number } = {},
): Promise<SedResult> {
	const { limit = STEP_LIMIT, cap = STDOUT_CAP } = options;
	let out = new Uint8Array(1024);
	let size = 0;
	const err: number[] = [];
	let tooLarge = false;
	const sed = await createSed({
		thisProgram: "sed",
		preRun: [
			({ ENV, FS }) => {
				ENV.SED_TRACE = String(limit);
				// Must be in preRun: after start the streams exist and FS.init throws EEXIST.
				FS.init(
					() => null,
					(byte) => {
						if (byte === null) return;
						// The throw may be swallowed as an I/O error inside the wasm, so the flag is the truth.
						if (size >= cap) {
							tooLarge = true;
							throw new CapError();
						}
						if (size === out.length) {
							const bigger = new Uint8Array(out.length * 2);
							bigger.set(out);
							out = bigger;
						}
						out[size++] = byte;
					},
					(byte) => {
						if (byte !== null) err.push(byte);
					},
				);
				FS.mkdir("/work");
				FS.chdir("/work");
			},
		],
	});
	for (const f of files) sed.FS.writeFile(f.name, f.text);
	let status = 0;
	try {
		status = sed.callMain(args);
	} catch (e) {
		if (e instanceof CapError) {
			status = 4;
		} else if (e && typeof e === "object" && "status" in e && typeof e.status === "number") {
			status = e.status;
		} else throw e;
	}
	if (tooLarge) status = 4;
	const { FS } = sed;
	const result = FS.readdir("/work")
		.filter((name) => FS.isFile(FS.stat(name).mode))
		.sort()
		.map((name) => ({ name, text: FS.readFile(name, { encoding: "utf8" }) }));
	const dec = new TextDecoder();
	return {
		status,
		stream: dec.decode(out.subarray(0, size)),
		// The cap makes sed report a write error that real sed would never print; the tooLarge notice explains instead
		stderr: tooLarge ? "" : dec.decode(new Uint8Array(err)),
		files: result,
		tooLarge,
	};
}
