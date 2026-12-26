import type { Texts } from "../cs";

/** Label of a block field, read from the texts of the current language (argLabels). */
export type ParamLabel = (t: Texts) => string;

/**
 * How a param is edited on the block: free text, the flags popup with the flags of s or of a /regex/ address, a menu
 * of the labels of the `:` blocks, a menu of the debugger's files, or a checkbox (value "TRUE" or "FALSE").
 */
export type ParamField = "text" | "flags" | "addressFlags" | "label" | "file" | "check";

/** One field on a puzzle block; its value is always text. */
export type ParamSpec = {
	/** Label written on the block before the field. */
	label: ParamLabel;
	/** Text the field starts with; "" when omitted. */
	initial?: string;
	/** How the param is edited; "text" when omitted. */
	field?: ParamField;
	/** Cleans typed text of a "text" field; the returned text is what the field keeps. */
	validate?: (text: string) => string;
};

/**
 * Puzzle block of one sed command or address. Name, tooltip and color are not in the spec: a command takes them from
 * shared/sed/commands, an address block from puzzle.extras in the texts and the { } group (SedBlocks).
 */
export type BlockSpec<P extends string = string> = {
	/** Fields by key, in command-syntax order (the order they appear on the block). */
	params: Record<P, ParamSpec>;
	/** The command reads its text up to the end of the line, so the next command must start on a new line, not after ';'. */
	endsLine?: boolean;
	/** The block holds other blocks ({ } and the address blocks); their code is passed to `code` as `body`. */
	body?: boolean;
	/** Code label at the start of the block; the command itself when omitted (address blocks show their syntax). */
	codeLabel?: string;
	// Method syntax on purpose: it lets a spec with concrete keys fit BlockSpec<string>.
	/** sed code of the block from its field values; `body` is the code of the inner blocks ("" without `body`). */
	code(values: Record<P, string>, body: string): string;
};

/** Identity helper: infers the param keys, so `code` gets typed values (v.pattern, not v["PATTERN"]). */
export const defineBlock = <P extends string>(spec: BlockSpec<P>) => spec;

/** Blockly block type of a sed command or an extra block kind (blockSpecs keys). */
export const blockType = (key: string) => `sed_${key}`;

/** Name of the statement input that holds the inner blocks of a `body` block. */
export const BODY_INPUT = "BODY";
