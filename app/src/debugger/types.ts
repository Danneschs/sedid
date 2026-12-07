// What the debugger UI shows. The UI only reads these; later the sed trace fills them.
// Texts are not here: the UI composes them from cs.ts.
import type { cs } from "../cs";
import type { Cycle, SedFile, Snapshot } from "../shared/sed/types";

/** Playback speed. */
export type Speed = keyof typeof cs.speeds;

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
