import type { Command } from "../shared/sed/commands";
import type { Recording, StepState } from "../shared/sed/types";

/** Product of the two lengths above which diffText stops comparing and returns one removed+added pair. */
export const DIFF_LIMIT = 100_000;
/** The most steps a lesson example may have: the player shows one dot per frame. */
export const MAX_STEPS = 40;

/** A run of text in the pattern space diff. */
export type Segment = { kind: "same" | "removed" | "added"; text: string };
/** Where newly printed text comes from: the pattern space (end of cycle, p, P, n, N, q) or the command chip (i, a, c, =, l, r, R…). */
export type OutputFrom = "pattern" | "command";
/** One state of the player. */
export type Frame = {
	/** null = frame 0, before sed read anything. */
	step: StepState | null;
	/** Everything printed up to and including this frame. */
	output: string;
	/** What this frame printed. */
	added: string;
	/** null when added is "". */
	from: OutputFrom | null;
	/** Pattern space against the previous frame; a step that replaces it (read, n, g, x) gives the new text as one same segment, [] when empty. */
	pattern: Segment[];
};
/** Everything the player needs for one example. */
export type PlayerData = { program: string[]; cycles: number; showHold: boolean; frames: Frame[] };

/** Appends text to the segments, merging with the last one of the same kind. */
function push(out: Segment[], kind: Segment["kind"], text: string): void {
	const last = out[out.length - 1];
	if (last?.kind === kind) last.text += text;
	else out.push({ kind, text });
}

/** Character diff (longest common subsequence over code points); removed before added in each change; one removed+added pair when a.length*b.length > DIFF_LIMIT. */
export function diffText(a: string, b: string): Segment[] {
	const x = Array.from(a);
	const y = Array.from(b);
	const out: Segment[] = [];
	if (x.length * y.length > DIFF_LIMIT) {
		// shortcut: one segment over DIFF_LIMIT, lesson examples are short
		push(out, "removed", a);
		push(out, "added", b);
		return out;
	}
	// lcs[i][j] = common subsequence length of x[i..] and y[j..]
	const lcs = Array.from({ length: x.length + 1 }, () => new Array<number>(y.length + 1).fill(0));
	for (let i = x.length - 1; i >= 0; i--)
		for (let j = y.length - 1; j >= 0; j--)
			lcs[i][j] = x[i] === y[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
	let i = 0;
	let j = 0;
	let removed = "";
	let added = "";
	/** Flushes a pending change, removed first. */
	const flush = () => {
		if (removed) push(out, "removed", removed);
		if (added) push(out, "added", added);
		removed = added = "";
	};
	while (i < x.length || j < y.length) {
		if (i < x.length && j < y.length && x[i] === y[j]) {
			flush();
			push(out, "same", x[i]);
			i++;
			j++;
		} else if (j >= y.length || (i < x.length && lcs[i + 1][j] >= lcs[i][j + 1])) removed += x[i++];
		else added += y[j++];
	}
	flush();
	return out;
}

/** Commands that print the pattern space. */
const PATTERN_COMMANDS: Command[] = ["p", "P", "n", "N", "q"];
/** Commands that replace the pattern space instead of editing it: a character diff would show edits sed never made. */
const REPLACING_COMMANDS: Command[] = ["n", "g", "x"];

/** Frame 0 plus one frame per step, pattern diffed against the previous frame except on replacing steps; showHold = some step changed the hold space. */
export function frames(recording: Recording): PlayerData {
	let prev: Frame = { step: null, output: "", added: "", from: null, pattern: [] };
	let pattern = "";
	const list = [prev];
	for (const step of recording.steps) {
		const output = recording.output.slice(0, step.output);
		const added = output.slice(prev.output.length);
		const e = step.event;
		const fromPattern =
			e.kind === "endCycle" || (e.kind === "command" && PATTERN_COMMANDS.some((c) => c === e.command));
		const replaced =
			e.kind === "read" ||
			(e.kind === "command" && !e.skipped && REPLACING_COMMANDS.some((c) => c === e.command));
		prev = {
			step,
			output,
			added,
			from: added === "" ? null : fromPattern ? "pattern" : "command",
			pattern: !replaced
				? diffText(pattern, step.pattern)
				: step.pattern
					? [{ kind: "same", text: step.pattern }]
					: [],
		};
		pattern = step.pattern;
		list.push(prev);
	}
	return {
		program: recording.program,
		cycles: recording.cycles.length,
		showHold: recording.steps.some((s) => s.holdChanged),
		frames: list,
	};
}
