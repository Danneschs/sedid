// What the debugger components show, computed from a sed run. Pure functions, used by useDebugger.
import type { Recorded } from "../shared/sed/record";
import { describeCommand, scriptCode } from "../shared/sed/describe";
import type { Recording } from "../shared/sed/types";
import type { Texts } from "../cs";
import type { Outcome, ProgramRow, Run, TerminalEntry } from "./types";

/** Most steps an expanded cycle lists at once: a loop (b, t) can run thousands of steps in one cycle. Even. */
export const STEP_WINDOW = 50;

/** What the s step at index i did, or null when it is no s step. */
function outcome(recording: Recording, i: number): Outcome | null {
	const st = recording.steps[i];
	if (st.event.kind !== "command" || st.event.command !== "s") return null;
	if (st.event.skipped) return { kind: "skipped" };
	if (!st.patternChanged || i === 0) return { kind: "unchanged" };
	const { removed, added } = diff(recording.steps[i - 1].pattern, st.pattern);
	return { kind: "replaced", removed, added };
}

/** The outcomes of the s commands in the cycle of step index `step`, from its first step up to `step`; the latest wins. */
function cycleOutcomes(recording: Recording, step: number) {
	const { cycle } = recording.steps[step];
	let first = step;
	while (first > 0 && recording.steps[first - 1].cycle === cycle) first--;
	const outcomes: Record<number, Outcome> = {};
	for (let i = first; i <= step; i++) {
		const o = outcome(recording, i);
		const index = recording.steps[i].command;
		if (o && index !== undefined) outcomes[index] = o;
	}
	const start = recording.steps[first];
	const readLine = start.event.kind === "read" ? { text: start.pattern, source: start.source } : null;
	return { outcomes, readLine };
}

/**
 * The one span where two texts differ: common suffix and prefix cut off. With several replacements (s///g) it spans
 * all of them; a replacement sharing characters with the match shrinks it (s/pes/pesík/ → "" → "ík").
 */
function diff(before: string, after: string) {
	// the suffix first: inside a run of equal characters the span lands leftmost, where sed replaces
	let q = 0;
	while (q < before.length && q < after.length && before[before.length - 1 - q] === after[after.length - 1 - q]) q++;
	let p = 0;
	while (p < before.length - q && p < after.length - q && before[p] === after[p]) p++;
	return { at: p, removed: before.slice(p, before.length - q), added: after.slice(p, after.length - q) };
}

/** The run at step index `step` (0 = first step) as Program, Steps and StepCard show it. Needs at least one step. */
export function toRun(recording: Recording, step: number, breakpoints: number[], expanded: number[]): Run {
	const now = recording.steps[step];
	// the current cycle is always open
	const open = expanded.includes(now.cycle) ? expanded : [...expanded, now.cycle];
	const { outcomes, readLine } = cycleOutcomes(recording, step);
	return {
		program: programRows(recording.program, recording.letters, recording.extended),
		breakpoints,
		expanded: open,
		current: {
			...now,
			total: recording.steps.length,
			printed: recording.output.slice(recording.steps[step - 1]?.output ?? 0, now.output),
		},
		outcomes,
		readLine,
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

/**
 * sed's program as rows: labels apart from commands, commands after a label nested, jumps pointing at their label.
 * A jump's target is matched against the known label names, not parsed, so a regex address like /a b/ is no label.
 */
export function programRows(program: string[], letters: string[], extended = false): ProgramRow[] {
	// sed indents the commands of a { block, labels too
	const labels = program.flatMap((code, i) => (letters[i] === ":" ? [{ i, name: code.trim().slice(1) }] : []));
	return program.map((code, i): ProgramRow => {
		const letter = letters[i];
		const section = labels.filter((l) => l.i <= i).length;
		if (letter === ":") return { kind: "label", code, name: labels.find((l) => l.i === i)!.name, section };
		const detail = describeCommand(code, letter, extended);
		const row: ProgramRow = {
			kind: "command",
			code: scriptCode(code),
			letter,
			nested: labels.some((l) => l.i < i),
			section,
			...(detail ? { detail } : {}),
		};
		if ("btT".includes(letter)) {
			const end = (name: string) => code === `${letter} ${name}` || code.endsWith(` ${letter} ${name}`);
			row.jump = labels.find((l) => end(l.name))?.i ?? "end";
		}
		return row;
	});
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

/** A line under a command in the terminal; kind is its style. */
export type EntryLine = { kind: "out" | "error" | "dim"; text: string };

/** The lines the terminal shows under a command, in order; the copied log is made of the same lines. */
export function entryLines(entry: TerminalEntry, t: Texts): EntryLine[] {
	const lines: EntryLine[] = [];
	// sed's output ends with a newline; a trailing empty line would only add a gap. The stepped entry keeps the
	// line even when empty, so a step changes only text, which the live region does not announce
	if (entry.output || entry.stepping) lines.push({ kind: "out", text: entry.output.replace(/\n$/, "") });
	if (entry.error) lines.push({ kind: "error", text: entry.error.replace(/\n$/, "") });
	if (entry.refusal) lines.push({ kind: "error", text: t.terminal.refusals[entry.refusal] });
	if (entry.failed !== undefined) lines.push({ kind: "error", text: `${t.notices.text.runFailed} ${entry.failed}` });
	if (entry.notice)
		lines.push({
			kind: "dim",
			text:
				entry.notice.kind === "noInput"
					? t.terminal.notices.noInput
					: t.terminal.notices[entry.notice.kind](entry.notice.steps),
		});
	if (entry.shell) lines.push({ kind: "dim", text: t.terminal.shell });
	if (entry.stepping) {
		const { step, total } = entry.stepping;
		const nothing = entry.output ? "" : ` ${t.output.nothingToStep}`;
		lines.push({ kind: "dim", text: `(${t.terminal.stepping(step, total)})${nothing}` });
	}
	return lines;
}

/** The terminal as plain text, as it shows: each command after "$ ", then its lines. */
export const terminalText = (entries: TerminalEntry[], t: Texts) =>
	entries
		.flatMap((e) => [`$ ${e.command}`, ...entryLines(e, t).map((l) => l.text)])
		.filter(Boolean)
		.join("\n");

/** What a share link carries from the terminal: the command it runs again (the stepped one, else the last) and the other entries. */
export function shareLog(terminal: TerminalEntry[]): { command: string; log: TerminalEntry[] } {
	const again = terminal.find((e) => e.stepping) ?? terminal.at(-1);
	return { command: again?.command ?? "", log: terminal.filter((e) => e !== again) };
}
