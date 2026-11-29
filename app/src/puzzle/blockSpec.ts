/** One text field on a puzzle block. */
export type ParamSpec = {
	/** Label written on the block before the field (from cs.argLabels). */
	label: string;
	/** Text the field starts with; "" when omitted. */
	initial?: string;
	/** Cleans typed text; the returned text is what the field keeps. */
	validate?: (text: string) => string;
};

/** Puzzle block of one sed command; name, tooltip and color come from the command itself (shared/sed/commands). */
export type BlockSpec<P extends string = string> = {
	/** Fields by key, in command-syntax order (the order they appear on the block). */
	params: Record<P, ParamSpec>;
	// Method syntax on purpose: it lets a spec with concrete keys fit BlockSpec<string>.
	/** sed code of the block from its field values. */
	code(values: Record<P, string>): string;
};

/** Identity helper: infers the param keys, so `code` gets typed values (v.pattern, not v["PATTERN"]). */
export const defineBlock = <P extends string>(spec: BlockSpec<P>) => spec;
