// What the debugger components show, computed from a sed run. Pure functions, used by useDebugger.
import type { Recorded } from "../shared/sed/record";
import type { Recording } from "../shared/sed/types";
import type { Run, TerminalEntry } from "./types";

/** Most steps an expanded cycle lists at once: a loop (b, t) can run thousands of steps in one cycle. Even. */
export const STEP_WINDOW = 50;

/** The run at step index `step` (0 = first step) as Program, Steps and StepCard show it. Needs at least one step. */
export function toRun(recording: Recording, step: number, breakpoints: number[], expanded: number[]): Run {
	const now = recording.steps[step];
	// the current cycle is always open
	const open = expanded.includes(now.cycle) ? expanded : [...expanded, now.cycle];
	return {
		program: recording.program,
		breakpoints,
		expanded: open,
		current: {
			...now,
			total: recording.steps.length,
			printed: recording.output.slice(recording.steps[step - 1]?.output ?? 0, now.output),
		},
		cycles: recording.cycles.map((c) => {
			const size = c.steps.length;
			if (!open.includes(c.n)) return { n: c.n, size, steps: [], hiddenBefore: 0, hiddenAfter: 0 };
			// a window around the current step in its cycle, from the cycle's start in the others
			const at = c.n === now.cycle ? c.steps.findIndex((s) => s.n === now.step) : 0;
			const from = Math.max(0, Math.min(at - STEP_WINDOW / 2, size - STEP_WINDOW));
			const steps = c.steps.slice(from, from + STEP_WINDOW);
			return { n: c.n, size, steps, hiddenBefore: from, hiddenAfter: size - from - steps.length };
		}),
	};
}

/** The terminal entry of a command: why it was refused, or sed's output, stderr and a notice for a cut or empty run. */
export function terminalEntry(command: string, result: Recorded): TerminalEntry {
	if ("refusal" in result) return { command, output: "", refusal: result.refusal };
	const { sed, recording } = result;
	// no recording (bad script, --help): sed's plain stdout
	const entry: TerminalEntry = { command, output: recording?.output ?? sed.stream };
	if (sed.stderr) entry.error = sed.stderr;
	if (recording?.shell) entry.shell = true;
	const steps = recording?.steps.length ?? 0;
	if (sed.tooLarge) entry.notice = { kind: "tooLarge", steps };
	else if (recording?.limit) entry.notice = { kind: "limit", steps };
	else if (recording && !recording.steps.some((s) => s.event.kind === "read"))
		entry.notice = { kind: "noInput", steps };
	return entry;
}

/** The entry of the run being stepped: only what sed printed up to step index `step`, and where stepping is. */
export function steppingEntry(entry: TerminalEntry, recording: Recording, step: number): TerminalEntry {
	return {
		...entry,
		output: recording.output.slice(0, recording.steps[step].output),
		stepping: { step: step + 1, total: recording.steps.length },
	};
}
