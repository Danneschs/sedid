// What the debugger UI shows. The UI only reads these; useDebugger fills them from a sed run.
// Texts are not here: the UI composes them from cs.ts / en.ts.
import type { CommandDetail } from "../shared/sed/describe";
import type { ShellError } from "../shared/sed/shell";
import type { SedFile, Snapshot, SourceLine, Step } from "../shared/sed/types";

/** Why a file name was refused: blank, not a plain name in /work (slash, "." or ".."), or used by another tab. Texts in cs.files.nameErrors. */
export type FileNameError = "empty" | "slash" | "taken";

/** Why a file opened from the computer was not read: over the size limit, or the browser could not read it. Texts in cs.opening.refusals. */
export type OpenRefusal = "tooLarge" | "unreadable";

/** Files opened from the computer that the user has to see: `taken` have names of existing tabs and wait for an answer. */
export type Opening = { taken: SedFile[]; refused: { name: string; refusal: OpenRefusal }[] };

/** A muted line under a run: the step limit or the output cap cut it, or it read no input line. Texts in cs.terminal.notices. */
export type TerminalNotice = "limit" | "tooLarge" | "noInput";

/** One command typed into the terminal and what sed answered. */
export type TerminalEntry = {
	/** The command line as typed, e.g. "sed -n '$p' vstup.txt". */
	command: string;
	/** sed's stdout; for the run being stepped, only the output up to the current step. */
	output: string;
	/** sed's stderr, as sed printed it. */
	error?: string;
	/** The line was not run: why (text in cs.terminal.refusals). */
	refusal?: ShellError;
	/** sed-wasm did not load or sed crashed; the error's own message, shown after cs.notices.text.runFailed. */
	failed?: string;
	/** steps = how many steps the run recorded. */
	notice?: { kind: TerminalNotice; steps: number };
	/** The run printed placeholders $(command) for `e` commands, there is no shell (text in cs.terminal.shell). */
	shell?: true;
	/** Set on the entry whose run is being stepped through. */
	stepping?: { step: number; total: number };
};

/** A cycle as the step list shows it: collapsed = no steps; expanded = at most a window of its steps. */
export type CycleRows = { n: number; size: number; steps: Step[]; hiddenBefore: number; hiddenAfter: number };

/**
 * One entry of the program as the Program panel shows it, index-aligned with sed's program; a command's code has its
 * regexes as a script writes them (scriptCode). nested = a label comes
 * earlier; jump (b, t, T only) = index of the target label row, or "end" for a jump to the end of the script;
 * section = how many labels come at or before this row (0 = before the first label), for its colour.
 */
export type ProgramRow =
	| { kind: "label"; code: string; name: string; section: number }
	| {
			kind: "command";
			code: string;
			letter: string;
			nested: boolean;
			section: number;
			jump?: number | "end";
			detail?: CommandDetail;
	  };

/**
 * What an s command did the last time it ran in the current cycle: replaced = the span of the pattern space it changed
 * (one span over all matches of s///g); unchanged = it ran and the pattern space stayed the same (no match, or s/a/a/);
 * skipped = its address did not match.
 */
export type Outcome =
	{ kind: "replaced"; removed: string; added: string } | { kind: "unchanged" } | { kind: "skipped" };

/** A sed run being stepped through. */
export type Run = {
	/** Commands as sed parsed and printed them, by index, as Program shows them. */
	program: ProgramRow[];
	/** Indexes into program with a breakpoint. */
	breakpoints: number[];
	/** Cycles shown expanded: the current one plus those expanded by hand. */
	expanded: number[];
	/** Step list rows: collapsed cycles have no steps, expanded ones a window of them. */
	cycles: CycleRows[];
	current: Snapshot;
	/** By program index, for the s commands that ran in the current cycle up to the current step. */
	outcomes: Record<number, Outcome>;
	/** The line sed read at the start of the current cycle; null when the cycle began without a read (after D). */
	readLine: { text: string; source: SourceLine | null } | null;
};

/** Everything the debugger page shows. */
export type DebuggerView = {
	terminal: TerminalEntry[];
	prompt: string;
	files: SedFile[];
	activeFile: string;
	/** Playback speed in steps per second. */
	speed: number;
	playing: boolean;
	/** sed is running: the run button is disabled. */
	busy: boolean;
	/** null = nothing has run yet. */
	run: Run | null;
	/** Files opened from the computer waiting for the user (replace taken names?); null = none. */
	opening: Opening | null;
};
