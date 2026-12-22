import { groups, palette } from "./commands";
import { describeCommand, scriptCode } from "./describe";
import type { Trace } from "./trace";
import type { Cycle, DebugCommand, Recording, SedFile, SourceLine, StepEvent, StepState, StepTag } from "./types";

const known = new Set<string>([...groups.flatMap((g) => palette[g]), "}"]);

/** Number of lines of a file's text (a missing final newline still ends the last line). */
const lineCount = (text: string) => (text === "" ? 0 : text.replace(/\n$/, "").split("\n").length);

/**
 * before = the tabs as sed read them; after = files after the run (a file the run changed gets source null);
 * extended = the run used -E, which sed's debug output does not show.
 */
export function buildRecording(trace: Trace, before: SedFile[], after: SedFile[], extended = false): Recording {
	const steps: StepState[] = [];
	const cycles: Cycle[] = [];
	let output = "";
	let cycle = 0;
	let file = "";
	let base = 0;
	let prev: (typeof trace.events)[number] | undefined;
	let prevState: StepState | undefined;
	let emptied = false; // after d/c, pattern space is empty until the next read
	// Per input file, computed once: looking it up per step made big files quadratic
	const sources = new Map(
		before.map((f) => [
			f.name,
			{ lines: lineCount(f.text), changed: after.find((a) => a.name === f.name)?.text !== f.text },
		]),
	);
	const details = trace.program.map((code, i) => describeCommand(code, trace.letters[i], extended));
	trace.events.forEach((ev, k) => {
		// A cmd/end record can already name the next file (a `$` check opens it), so only a record that
		// consumed a line (read, or n/N moving `line`) is trusted; the others inherit the file.
		if (ev.e === "read" || !prev || ev.line !== prev.line) {
			if (ev.f !== file) base = ev.line - 1;
			file = ev.f;
		}
		const executed = ev.e === "cmd" && !ev.skip;
		const letter = ev.e === "cmd" ? trace.letters[ev.i] : "";
		if (ev.e === "read") emptied = false;
		if (executed && (letter === "d" || letter === "c" || (letter === "D" && trace.events[k + 1]?.e === "end")))
			emptied = true;
		const prevCmd = prev?.e === "cmd" && !prev.skip && trace.letters[prev.i] === "D";
		if (ev.e === "read" || (prevCmd && ev.e === "cmd") || cycle === 0) cycle++;
		const event: StepEvent =
			ev.e === "read"
				? { kind: "read", line: ev.line }
				: ev.e === "end"
					? { kind: "endCycle" }
					: {
							kind: "command",
							command: known.has(letter) ? (letter as DebugCommand) : null,
							code: scriptCode(trace.program[ev.i]),
							skipped: ev.skip,
							...(details[ev.i] ? { detail: details[ev.i]! } : {}),
							// n/N that read a line move `line`; one that did not found no next line and ended the cycle
							...(executed && (letter === "n" || letter === "N") && ev.line === prev?.line
								? { noNextLine: ev.out === "" ? ("silent" as const) : ("printed" as const) }
								: {}),
						};
		output += ev.out;
		// shortcut: the same file named twice in a row keeps its base, so its second copy maps to a wrong or no line; upgrade if the trace marks file switches.
		const info = sources.get(file);
		const line = ev.line - base;
		const source: SourceLine | null =
			file === "-" || !info || info.changed || line < 1 || line > info.lines ? null : { file, line };
		const pattern = emptied ? "" : ev.p;
		const state: StepState = {
			step: k + 1,
			cycle,
			line: ev.line,
			source,
			event,
			...(ev.e === "cmd" ? { command: ev.i } : {}),
			pattern,
			hold: ev.h,
			patternChanged: pattern !== (prevState?.pattern ?? ""),
			holdChanged: ev.h !== (prevState?.hold ?? ""),
			output: output.length,
		};
		const tags: StepTag[] = [];
		if (state.patternChanged) tags.push("pattern");
		if (state.holdChanged) tags.push("hold");
		if (ev.out !== "") tags.push("output");
		if (ev.e === "cmd" && ev.skip) tags.push("skipped");
		if (cycles[cycles.length - 1]?.n !== cycle) cycles.push({ n: cycle, steps: [] });
		cycles[cycles.length - 1].steps.push({
			n: state.step,
			event,
			tags,
			...(ev.e === "cmd" ? { command: ev.i } : {}),
		});
		steps.push(state);
		prev = ev;
		prevState = state;
	});
	return {
		program: trace.program,
		letters: trace.letters,
		extended,
		steps,
		cycles,
		output,
		limit: trace.limit,
		shell: trace.shell,
	};
}
