import { blockType, BODY_INPUT } from "./blockSpec";
import { bracketEnd } from "../shared/sed/regex";

/** Blockly JSON state of one block, as Blockly.serialization loads it. */
export type BlockState = {
	type: string;
	fields?: Record<string, string>;
	inputs?: Record<string, { block: BlockState }>;
	next?: { block: BlockState };
	x?: number;
	y?: number;
};

/** Blockly JSON state of a workspace: the blocks of one script as one stack. */
export type WorkspaceState = { blocks: { languageVersion: 0; blocks: BlockState[] } };

/** An address the blocks can express (line, range, pattern, last), or the reason it is kept as custom code. */
type Address = { kind: string; fields: Record<string, string> } | "none" | "raw";

/** Where the stack starts on the canvas. */
const ORIGIN = 40;

/** Commands without arguments. */
const PLAIN = new Set("=dDgGhHnNpPxzF");

/**
 * Blocks of a valid sed script (sed has parsed it: see scriptCheck), as Blockly JSON state; "" gives no blocks.
 * A command the blocks cannot express (e.g. with `!`, `first~step`, `/re/I`, `s///w file`, multi-line text) becomes
 * one custom code block holding its text as written, address included, so the built script does the same.
 */
export function blocksFromScript(script: string): WorkspaceState {
	const blocks = new Parser(script).list(false);
	const stack = chain(blocks);
	return { blocks: { languageVersion: 0, blocks: stack ? [{ ...stack, x: ORIGIN, y: ORIGIN }] : [] } };
}

/** Links sibling blocks into a stack (each the `next` of the one before); undefined for none. */
function chain(blocks: BlockState[]): BlockState | undefined {
	return blocks.reduceRight<BlockState | undefined>(
		(next, b) => (next ? { ...b, next: { block: next } } : b),
		undefined,
	);
}

const block = (key: string, fields?: Record<string, string>, body?: BlockState[]): BlockState => {
	const inner = body && chain(body);
	return {
		type: blockType(key),
		...(fields && { fields }),
		...(inner && { inputs: { [BODY_INPUT]: { block: inner } } }),
	};
};

/** Reads a sed script command by command, the way GNU sed 4.9 compiles it (compile.c). */
class Parser {
	private i = 0;
	private readonly s: string;

	constructor(script: string) {
		this.s = script;
	}

	/** Blocks up to the end of the script, or up to the `}` closing the current braces (`inBraces`). */
	list(inBraces: boolean): BlockState[] {
		const out: BlockState[] = [];
		for (;;) {
			this.skip(" \t\n;");
			if (this.i >= this.s.length) return out;
			if (this.s[this.i] === "}" && inBraces) {
				this.i++;
				return out;
			}
			out.push(this.command());
		}
	}

	/** One command with its address: its block, or a custom code block with its text. */
	private command(): BlockState {
		const start = this.i;
		const raw = () => block("raw", { code: this.s.slice(start, this.i) });
		if (this.s[this.i] === "#") {
			const text = this.toEol(++this.i);
			// "#n" at the very start of the script is the -n option when the line ends there; kept as written either way
			if (start === 0 && text.startsWith("n")) return raw();
			return block("#", { text: text.replace(/^ /, "") });
		}
		const address = this.address();
		this.skip(" \t");
		const c = this.s[this.i++];
		if (c === "{") {
			const body = this.list(true);
			if (address === "raw") return raw();
			return address === "none" ? block("{", undefined, body) : block(address.kind, address.fields, body);
		}
		const cmd = this.body(c);
		// c on a range prints its text once, at the range end; in braces it would print it on every line
		const rangeChange = c === "c" && typeof address === "object" && address.kind === "range" && !address.fields.not;
		if (address === "raw" || cmd === "raw" || rangeChange) return raw();
		return address === "none" ? cmd : block(address.kind, address.fields, [cmd]);
	}

	/** The block of command `c` (its arguments read), or "raw" when the blocks cannot hold them. */
	private body(c: string): BlockState | "raw" {
		if (PLAIN.has(c)) return block(c);
		switch (c) {
			case "s": {
				const d = this.s[this.i++];
				const pattern = toSlash(this.part(d, true), d);
				const replacement = toSlash(this.part(d), d, true);
				// GNU skips blanks between the flags
				const flags = this.while(/[gpiImMe0-9 \t]/).replace(/[ \t]/g, "");
				if (this.s[this.i] === "w") {
					this.toEol(this.i);
					return "raw";
				}
				// The block writes e before p; written the other way p prints before e runs.
				if (pattern.includes("\n") || replacement.includes("\n") || /p.*e/.test(flags)) return "raw";
				return block("s", { pattern, replacement, flags });
			}
			case "y": {
				const d = this.s[this.i++];
				const source = literal(this.part(d));
				const target = literal(this.part(d));
				return source === null || target === null ? "raw" : block("y", { source, target });
			}
			case "a":
			case "i":
			case "c":
				return this.text(c);
			case ":":
				this.skip(" \t");
				return block(":", { name: this.label() });
			case "b":
			case "t":
			case "T":
				this.skip(" \t");
				return block(c, { label: this.label() });
			case "r":
			case "R":
			case "w":
			case "W":
				this.skip(" \t");
				return block(c, { file: this.toEol(this.i) });
			case "e":
				this.skip(" \t");
				return block("e", { command: this.toEol(this.i) });
			case "l":
			case "q":
			case "Q":
				this.skip(" \t");
				return block(c, { n: this.while(/[0-9]/) });
			case "v":
				this.skip(" \t");
				return block("v", { version: this.while(/[^\s;}]/) });
			default:
				// Not reached for a script sed accepted; kept whole up to the next separator.
				this.while(/[^;\n]/);
				return "raw";
		}
	}

	/** Text of a, i or c: a one-liner, or one line after `a\`; more lines or leading blanks are kept as custom code. */
	private text(c: string): BlockState | "raw" {
		this.skip(" \t");
		if (this.s[this.i] === "\\") {
			this.i++;
			if (this.s[this.i] === "\n") this.i++;
		}
		let line = this.toEol(this.i);
		// The block writes `a text`, which drops a leading backslash or blanks of the text.
		if (line && !/^[\s\\]/.test(line) && !line.endsWith("\\")) return block(c, { text: line });
		// A line ending in \ goes on with the next one: the block holds one line without leading blanks.
		while (line.endsWith("\\") && this.i < this.s.length) {
			this.i++;
			line = this.toEol(this.i);
		}
		return "raw";
	}

	/** The address before a command, read whole even when the blocks cannot express it; `!` ticks the except box. */
	private address(): Address {
		const first = this.point();
		if (first === null) return "none";
		let second: string | null = null;
		this.skip(" \t");
		if (this.s[this.i] === ",") {
			this.i++;
			this.skip(" \t");
			second = this.point(true);
		}
		this.skip(" \t");
		let negated = false;
		while (this.s[this.i] === "!") {
			negated = true;
			this.i++;
			this.skip(" \t");
		}
		const found = (kind: string, fields: Record<string, string>) => ({
			kind,
			fields: negated ? { ...fields, not: "TRUE" } : fields,
		});
		const line = /^[1-9][0-9]*$/;
		if (second === null) {
			if (line.test(first)) return found("line", { n: first });
			if (first === "$") return found("last", {});
			// An empty regex (//) reuses the last one; the block would drop the address instead.
			if (first.startsWith("/") && first !== "/") return found("pattern", { pattern: first.slice(1) });
			return "raw";
		}
		if (line.test(first) && (line.test(second) || second === "$"))
			return found("range", { from: first, to: second });
		return "raw";
	}

	/**
	 * One address point: a number (maybe first~step), $, a regex (with I/M flags) or, after a comma, +N / ~N.
	 * A plain regex comes back as "/" + its text with the / delimiter (a custom delimiter is turned into /).
	 */
	private point(second = false): string | null {
		const c = this.s[this.i];
		if (c === "$") {
			this.i++;
			return "$";
		}
		if (/[0-9]/.test(c ?? "") || (second && (c === "+" || c === "~"))) {
			if (!/[0-9]/.test(c)) this.i++;
			const n = this.while(/[0-9]/);
			if (this.s[this.i] === "~") {
				this.i++;
				return `${n}~${this.while(/[0-9]/)}`;
			}
			return /[0-9]/.test(c) ? n : `${c}${n}`;
		}
		if (c === "/" || c === "\\") {
			this.i++;
			const d = c === "/" ? "/" : this.s[this.i++];
			const re = this.part(d, true);
			const flags = this.while(/[IM]/);
			// With flags (I, M) it is no "/" point, so it stays custom code: the pattern block has none.
			return flags ? `${flags}${re}` : `/${toSlash(re, d)}`;
		}
		return null;
	}

	/** Text up to the next unescaped delimiter `d` (consumed), escapes kept as written; a `regex` skips brackets. */
	private part(d: string, regex = false) {
		const start = this.i;
		while (this.i < this.s.length && this.s[this.i] !== d) {
			const c = this.s[this.i];
			this.i = c === "\\" ? this.i + 2 : regex && c === "[" ? bracketEnd(this.s, this.i) : this.i + 1;
		}
		return this.s.slice(start, this.i++);
	}

	/** Label of :, b, t, T: up to whitespace, `;` or `}`. */
	private label() {
		return this.while(/[^\s;}]/);
	}

	/** Text from `from` to the end of the line (the newline is left for the separator skip). */
	private toEol(from: number) {
		const end = this.s.indexOf("\n", from);
		this.i = end < 0 ? this.s.length : end;
		return this.s.slice(from, this.i);
	}

	/** Reads characters while they match `re`. */
	private while(re: RegExp) {
		const start = this.i;
		while (this.i < this.s.length && re.test(this.s[this.i])) this.i++;
		return this.s.slice(start, this.i);
	}

	/** Skips characters in `chars`. */
	private skip(chars: string) {
		while (this.i < this.s.length && chars.includes(this.s[this.i])) this.i++;
	}
}

/**
 * A part written between delimiters `d`, as it reads between slashes: \d becomes d (the block escapes a / itself).
 * In a regex a bracket stays as written: inside it \d is a backslash and d. In a `replacement` \& stays: with & as
 * the delimiter GNU keeps it a literal &.
 */
function toSlash(part: string, d: string, replacement = false) {
	if (d === "/" || (replacement && d === "&")) return part;
	let out = "";
	for (let i = 0; i < part.length;) {
		const c = part[i];
		const end = c === "\\" ? i + 2 : !replacement && c === "[" ? bracketEnd(part, i) : i + 1;
		out += c === "\\" && part[i + 1] === d ? d : part.slice(i, end);
		i = end;
	}
	return out;
}

/**
 * Characters of a y set as typed in the block (the block escapes them itself): \\ → \, \n → newline, \/ → /;
 * null for another escape, which the block could not write back.
 */
function literal(set: string): string | null {
	let ok = true;
	const out = set.replace(/\\(.)/gs, (_, ch: string) => {
		if (ch === "\\" || ch === "/") return ch;
		if (ch === "n") return "\n";
		ok = false;
		return "";
	});
	return ok ? out : null;
}
