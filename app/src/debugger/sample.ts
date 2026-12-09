// Sample data for the debugger UI while no sed run is connected: the run of `sed '1!G;h;$!d' vstup.txt`
// (reverse lines) on A, B, C, written by hand from what GNU sed does. It only serves to show the UI.
import type { Command } from "../shared/sed/commands";
import type { Step, StepTag } from "../shared/sed/types";
import type { CycleRows, DebuggerView } from "./types";

const command = (n: number, cmd: Command, code: string, skipped: boolean, changed: StepTag[] = []): Step => ({
	n,
	event: { kind: "command", command: cmd, code, skipped },
	tags: skipped ? ["skipped"] : changed,
});

/** Cycle c (1–3): reads line c, 1!G is skipped on line 1, $!d is skipped on the last line, which is then printed. */
const steps = (c: number): Step[] => {
	const n = (c - 1) * 5;
	const last = c === 3;
	return [
		{ n: n + 1, event: { kind: "read", line: c }, tags: [] },
		command(n + 2, "G", "1!G", c === 1, ["pattern"]),
		command(n + 3, "h", "h", false, ["hold"]),
		command(n + 4, "d", "$!d", last),
		{ n: n + 5, event: { kind: "endCycle" }, tags: last ? ["output"] : [] },
	];
};

/** Step list row of cycle c: an expanded cycle shows all its 5 steps, a collapsed one none. */
const rows = (c: number, expanded: boolean): CycleRows => ({
	n: c,
	size: 5,
	steps: expanded ? steps(c) : [],
	hiddenBefore: 0,
	hiddenAfter: 0,
});

/** The page while stepping: step 7 of 15, after 1!G on line 2; cycle 2 expanded. */
export const sampleView: DebuggerView = {
	terminal: [
		{ command: "sed -n '$p' vstup.txt", output: "C\n" },
		{
			command: "sed 's/a/b' vstup.txt",
			output: "",
			error: "sed: -e expression #1, char 5: unterminated `s' command",
		},
		{ command: "sed '1!G;h;$!d' vstup.txt", output: "", stepping: { step: 7, total: 15 } },
	],
	prompt: "",
	files: [
		{ name: "vstup.txt", text: "A\nB\nC\n" },
		{ name: "skript.sed", text: "1!G\nh\n$!d\n" },
	],
	activeFile: "vstup.txt",
	speed: 3,
	playing: false,
	run: {
		program: ["1!G", "h", "$!d"],
		breakpoints: [1],
		expanded: [2],
		cycles: [rows(1, false), rows(2, true), rows(3, false)],
		current: {
			step: 7,
			total: 15,
			cycle: 2,
			line: 2,
			source: { file: "vstup.txt", line: 2 },
			event: { kind: "command", command: "G", code: "1!G", skipped: false },
			command: 0,
			pattern: "B\nA",
			hold: "A",
			patternChanged: true,
			holdChanged: false,
		},
	},
};
