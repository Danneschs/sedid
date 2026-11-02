// Runs GNU sed compiled to WebAssembly (sed-wasm/) and parses its step trace.
// How the steps are obtained: sed itself is patched (sed-wasm/trace.patch). With env SED_TRACE set,
// it writes a JSON record to stdout after reading a line, after every command and at the end of a cycle,
// each prefixed with "\x1e". The records are interleaved with sed's normal output on the same stream,
// so the text between two records is exactly what the later step printed.
import createSed from "./sed.mjs";

/** One step of a sed run. line, pattern and hold are the state after the step; output is what the step printed. */
export type SedStep = {
	kind: "read" | "command" | "endCycle";
	/** Index into SedRun.program (kind "command" only). */
	command?: number;
	/** The command's address did not match (for "{": the block was skipped). */
	skipped?: boolean;
	line: number;
	pattern: string;
	hold: string;
	output: string;
};

/** Result of a sed run. */
export type SedRun = {
	/** Commands as sed parsed them, by index; nested ones are indented, a/i/c texts may span lines. */
	program: string[];
	steps: SedStep[];
	/** sed was stopped by the step limit (e.g. an endless loop). */
	limited: boolean;
	exitCode: number;
	/** sed's error messages, e.g. "sed: -e expression #1, char 5: unterminated `s' command". */
	stderr: string;
};

/** Trace record written by the patched sed (sed-wasm/trace.patch). */
type TraceRecord =
	| { e: "code"; i: number }
	| { e: "run" | "limit" }
	| { e: "read" | "end"; line: number; p: string; h: string }
	| { e: "cmd"; i: number; skip: boolean; line: number; p: string; h: string };

/** Splits sed's stdout into the program, the steps and their output. */
export function parseTrace(stdout: string): Omit<SedRun, "exitCode" | "stderr"> {
	const program: string[] = [];
	const steps: SedStep[] = [];
	let limited = false;
	// Each record is "\x1e" + JSON line, followed by the text written after it:
	// the command's code (after "code"), otherwise output of the next step.
	const [, ...chunks] = stdout.split("\x1e");
	let pending = "";
	for (const chunk of chunks) {
		const nl = chunk.indexOf("\n");
		const rec = JSON.parse(chunk.slice(0, nl)) as TraceRecord;
		const after = chunk.slice(nl + 1);
		if (rec.e === "code") {
			program[rec.i] = after.replace(/\n+$/, "");
			continue;
		}
		// Output before a read (appended a/r text) still belongs to the previous cycle.
		if (rec.e === "read" || rec.e === "limit") {
			if (steps.length) steps[steps.length - 1].output += pending;
			pending = "";
		}
		if (rec.e === "limit") limited = true;
		if (rec.e === "read" || rec.e === "end" || rec.e === "cmd") {
			steps.push({
				kind: rec.e === "read" ? "read" : rec.e === "end" ? "endCycle" : "command",
				...(rec.e === "cmd" && { command: rec.i, skipped: rec.skip }),
				line: rec.line,
				pattern: rec.p,
				hold: rec.h,
				output: pending,
			});
		}
		pending = after;
	}
	if (steps.length) steps[steps.length - 1].output += pending;
	return { program, steps, limited };
}

/**
 * Runs `script` on `input`, like `sed [flags] -e script file`, and returns every step of the run.
 * `flags` are optional sed command-line options, none by default; working ones: -n, -E/-r, -z, --posix,
 * --sandbox, -l N. Not useful here: -i (output goes to the file), -s (only one input file),
 * --debug (its text mixes into the output). Stops after `limit` commands (endless loops).
 * Each run loads a new instance: sed's main() keeps global state.
 */
export async function runSed(script: string, input: string, flags: string[] = [], limit = 10000): Promise<SedRun> {
	const out: number[] = [];
	const err: string[] = [];
	const sed = await createSed({
		thisProgram: "sed",
		printErr: (line) => err.push(line),
		preRun: [
			(m) => {
				m.ENV.SED_TRACE = String(limit);
				m.FS.init(null, (byte) => byte !== null && out.push(byte), null);
			},
		],
	});
	sed.FS.writeFile("/input", input);
	let exitCode: number;
	try {
		exitCode = sed.callMain([...flags, "-e", script, "/input"]);
	} catch (e) {
		// Emscripten's ExitStatus is not an Error subclass
		const exit = e as { name?: string; status?: number };
		if (exit?.name !== "ExitStatus" || exit.status === undefined) throw e;
		exitCode = exit.status;
	}
	return { ...parseTrace(new TextDecoder().decode(new Uint8Array(out))), exitCode, stderr: err.join("\n") };
}
