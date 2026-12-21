// Data the sed engine and its consumers share. Texts are not here: the UI composes them from cs.ts / en.ts.
import type { cs } from "../../cs";
import type { Command } from "./commands";
import type { CommandDetail } from "./describe";

/** Marker of a step in the step list. */
export type StepTag = keyof typeof cs.steps.tags;

/** A virtual file in the files panel. */
export type SedFile = { name: string; text: string };

/** Where an input line lies in the files (line from 1). */
export type SourceLine = { file: string; line: number };

/** Commands the debugger shows: the shared table plus "}", which belongs to the { block and is no command of its own. */
export type DebugCommand = Command | "}";

/**
 * What happened in a step. code = the command as sed printed it, e.g. "1!G"; command null = a letter the debugger has
 * no text for. noNextLine = an executed n/N found no next line, so the cycle ended there, printing or not.
 */
export type StepEvent =
	| { kind: "read"; line: number }
	| {
			kind: "command";
			command: DebugCommand | null;
			code: string;
			skipped: boolean;
			/** What the command does with its arguments (s, y, a regex address), for a sentence; absent when nothing to say. */
			detail?: CommandDetail;
			noNextLine?: "printed" | "silent";
	  }
	| { kind: "endCycle" };

/** One row of the step list. n counts from 1 over the whole run. */
export type Step = {
	n: number;
	event: StepEvent;
	tags: StepTag[];
	/** Index into the program of this step's command (command steps only). */
	command?: number;
};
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
	/** What this step printed to the output ("" for none). */
	printed: string;
	/** An s step that changed the pattern space: the span at `at` of the previous pattern space it replaced. */
	change?: { at: number; removed: string; added: string };
	/** The next step is an s that will replace this span of the current pattern space. */
	upcoming?: { at: number; length: number };
};

/** sed state after one step of a recorded run; output = length of Recording.output printed up to and including this step. */
export type StepState = Omit<Snapshot, "total" | "printed" | "change" | "upcoming"> & { output: number };

/** A whole run: the state after every step, the steps grouped by cycle and the full output. */
export type Recording = {
	program: string[];
	/** The command letter of each program entry (":" for a label), index-aligned with program. */
	letters: string[];
	/** The run used extended regexes (-E/-r); sed's debug output does not show it. */
	extended: boolean;
	steps: StepState[];
	cycles: Cycle[];
	output: string;
	limit: boolean;
	/** An `e` command or `s///e` ran: the browser has no shell, their output is the placeholder $(command). */
	shell: boolean;
};
