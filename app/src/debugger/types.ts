// What the debugger UI shows. The UI only reads these; later the sed trace fills them.
// Texts are not here: the UI composes them from cs.ts.
import type { cs } from "../cs";
import type { Command } from "../shared/sed/commands";

/** Playback speed. */
export type Speed = keyof typeof cs.speeds;
/** Marker of a step in the step list. */
export type StepTag = keyof typeof cs.steps.tags;

/** One command typed into the terminal and what sed answered. */
export type TerminalEntry = {
	/** The command line as typed, e.g. "sed -n '$p' vstup.txt". */
	command: string;
	/** sed's stdout; for the run being stepped, only the output up to the current step. */
	output: string;
	/** sed's stderr, as sed printed it. */
	error?: string;
	/** Set on the entry whose run is being stepped through. */
	stepping?: { step: number; total: number };
};

/** A virtual file in the files panel. */
export type SedFile = { name: string; text: string };

/** Where an input line lies in the files (line from 1). */
export type SourceLine = { file: string; line: number };

/** What happened in a step. code = the command as sed printed it, e.g. "1!G". */
export type StepEvent =
	| { kind: "read"; line: number }
	| { kind: "command"; command: Command; code: string; skipped: boolean }
	| { kind: "endCycle" };

/** One row of the step list. n counts from 1 over the whole run. */
export type Step = { n: number; event: StepEvent; tags: StepTag[] };
/** Steps of one sed cycle. */
export type Cycle = { n: number; steps: Step[] };

/** sed state after the current step. */
export type Snapshot = {
	step: number;
	total: number;
	cycle: number;
	/** sed's line number (as addresses and "=" see it, counted across files). */
	line: number;
	/** Where that line lies in the file tabs; null when it is not in any (e.g. after the last line). */
	source: SourceLine | null;
	event: StepEvent;
	/** Index into Run.program of this step's command (command steps only). */
	command?: number;
	pattern: string;
	hold: string;
	patternChanged: boolean;
	holdChanged: boolean;
};

/** A sed run being stepped through. */
export type Run = {
	/** Commands as sed parsed and printed them, by index. */
	program: string[];
	/** Indexes into program with a breakpoint. */
	breakpoints: number[];
	cycles: Cycle[];
	current: Snapshot;
};

/** Everything the debugger page shows. */
export type DebuggerView = {
	terminal: TerminalEntry[];
	prompt: string;
	files: SedFile[];
	activeFile: string;
	speed: Speed;
	playing: boolean;
	/** null = nothing has run yet. */
	run: Run | null;
};
