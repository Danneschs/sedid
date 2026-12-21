// A command as sed's debug printer wrote it, turned into data a sentence can be built from (describeText).
import { bracketEnd } from "./regex";

/** One piece of a regex. raw = a construct this reader does not explain, kept as written. */
export type RegexPart =
	| { kind: "text"; text: string }
	| { kind: "start" }
	| { kind: "end" }
	| { kind: "any" }
	| { kind: "newline" }
	/** items: single characters, ranges like "a-z" and POSIX class names like "alpha". */
	| { kind: "set"; items: string[]; negated: boolean }
	/** max null = no upper limit. */
	| { kind: "repeat"; part: RegexPart; min: number; max: number | null }
	| { kind: "group"; parts: RegexPart[] }
	| { kind: "or"; options: RegexPart[][] }
	| { kind: "backref"; n: number }
	| { kind: "raw"; text: string };

/** A regex as parts; null = the empty regex, with which sed reuses the last regex used. */
export type RegexDesc = RegexPart[] | null;

/** One piece of an s replacement: text, the whole match (&), a group (\1) or a case conversion kept raw. */
export type ReplPart =
	{ kind: "text"; text: string } | { kind: "match" } | { kind: "group"; n: number } | { kind: "raw"; text: string };

/** What a command does with its arguments: a single regex address, and an s or y command. */
export type CommandDetail = {
	address?: { regex: RegexDesc; negated: boolean };
	/** nth = replace only the n-th match. */
	s?: { regex: RegexDesc; replacement: ReplPart[]; global: boolean; nth?: number; icase: boolean; print: boolean };
	y?: { from: string; to: string };
};

/**
 * The detail of one program entry (code as sed printed it, letter = its command letter); null when there is nothing
 * to say beyond the command's name: no single regex address and no s or y. extended = the run used -E.
 */
export function describeCommand(code: string, letter: string, extended: boolean): CommandDetail | null {
	const detail: CommandDetail = {};
	let rest = code.trimStart(); // commands in a { block are indented
	if (rest.startsWith("/")) {
		const end = regexEnd(rest, 1);
		let k = end + 1;
		while (rest[k] === "I" || rest[k] === "M") k++;
		if (rest[k] === ",") return null; // a range: not described
		const negated = rest[k] === "!";
		if (negated) k++;
		detail.address = { regex: parseRegex(unescape(rest.slice(1, end)), extended), negated };
		rest = rest.slice(k).trimStart();
	} else if (/^[0-9$]/.test(rest) && letter !== "s" && letter !== "y") return null;
	else rest = rest.replace(/^[^sy]*?(?=[sy]\/)/, ""); // a line-number address before s or y: skipped

	if (letter === "s" && rest.startsWith("s/")) {
		const end = regexEnd(rest, 2);
		const tail = rest.slice(end + 1);
		// the replacement is printed raw: it ends at the last "/" followed by valid flags
		let cut = tail.length;
		while (cut >= 0) {
			cut = tail.lastIndexOf("/", cut - 1);
			if (cut < 0 || /^[gpeimM0-9]*(w.*)?$/.test(tail.slice(cut + 1))) break;
		}
		if (cut < 0) return Object.keys(detail).length ? detail : null;
		const flags = tail.slice(cut + 1).replace(/w.*$/, "");
		const nth = flags.match(/[0-9]+/);
		detail.s = {
			regex: parseRegex(unescape(rest.slice(2, end)), extended),
			replacement: parseReplacement(tail.slice(0, cut)),
			global: flags.includes("g"),
			...(nth ? { nth: Number(nth[0]) } : {}),
			icase: /[iI]/.test(flags),
			print: flags.includes("p"),
		};
	} else if (letter === "y" && rest.startsWith("y/") && rest.endsWith("/")) {
		// sed prints the slashes of y raw; both halves have the same length
		const inner = rest.slice(2, -1);
		const half = (inner.length - 1) / 2;
		if (Number.isInteger(half) && inner[half] === "/")
			detail.y = { from: inner.slice(0, half), to: inner.slice(half + 1) };
	}
	return detail.address || detail.s || detail.y ? detail : null;
}

/** Index of the "/" closing a printed regex that starts at i: a real backslash is printed doubled, "/" as \/. */
function regexEnd(code: string, i: number): number {
	let j = i;
	while (j < code.length && code[j] !== "/") j += code[j] === "\\" ? 2 : 1;
	return j;
}

const ESCAPES: Record<string, string> = {
	"\\": "\\",
	"/": "/",
	n: "\n",
	t: "\t",
	a: "\x07",
	f: "\f",
	v: "\v",
	r: "\r",
};

/** The regex source back from sed's printed form (\\ → \, \/ → /, \n → newline). */
const unescape = (printed: string) => printed.replace(/\\(.)/gs, (m, c: string) => ESCAPES[c] ?? m);

/** Parts of a regex source; null for the empty regex. */
function parseRegex(source: string, extended: boolean): RegexDesc {
	if (source === "") return null;
	const p = new RegexReader(source, extended);
	return p.alternation();
}

/** Recursive descent over a POSIX regex, BRE or ERE as GNU sed reads them. */
class RegexReader {
	i = 0;
	readonly src: string;
	readonly ere: boolean;
	constructor(src: string, ere: boolean) {
		this.src = src;
		this.ere = ere;
	}

	private at(s: string) {
		return this.src.startsWith(s, this.i);
	}
	private get bar() {
		return this.ere ? "|" : "\\|";
	}
	private get close() {
		return this.ere ? ")" : "\\)";
	}

	/** Options separated by | (ERE) or \| (BRE); one option gives its parts directly. */
	alternation(): RegexPart[] {
		const options = [this.sequence()];
		while (this.at(this.bar)) {
			this.i += this.bar.length;
			options.push(this.sequence());
		}
		return options.length === 1 ? options[0] : [{ kind: "or", options }];
	}

	private sequence(): RegexPart[] {
		const parts: RegexPart[] = [];
		const start = this.i;
		while (this.i < this.src.length && !this.at(this.bar) && !this.at(this.close)) {
			const atStart = this.i === start;
			const quant = this.quantifier(atStart);
			if (quant && parts.length) {
				const last = parts.pop()!;
				// a quantifier repeats only the last character of a text run
				if (last.kind === "text" && last.text.length > 1) {
					parts.push({ kind: "text", text: last.text.slice(0, -1) });
					parts.push({ ...quant, part: { kind: "text", text: last.text.slice(-1) } });
				} else parts.push({ ...quant, part: last });
				continue;
			}
			const atom = this.atom(atStart);
			const last = parts[parts.length - 1];
			if (atom.kind === "text" && last?.kind === "text") last.text += atom.text;
			else parts.push(atom);
		}
		return parts;
	}

	/** A quantifier at the cursor (consumed), or null. A star at the start of a BRE sequence is literal. */
	private quantifier(atStart: boolean): { kind: "repeat"; min: number; max: number | null } | null {
		const { src, ere } = this;
		if (src[this.i] === "*" && !(atStart && !ere)) return this.take(1, 0, null);
		if (this.at(ere ? "+" : "\\+")) return this.take(ere ? 1 : 2, 1, null);
		if (this.at(ere ? "?" : "\\?")) return this.take(ere ? 1 : 2, 0, 1);
		const open = ere ? "{" : "\\{";
		if (this.at(open)) {
			const close = ere ? "}" : "\\}";
			const end = src.indexOf(close, this.i);
			const m = end < 0 ? null : src.slice(this.i + open.length, end).match(/^(\d+)(,(\d*))?$/);
			if (m) {
				this.i = end + close.length;
				return { kind: "repeat", min: Number(m[1]), max: m[2] ? (m[3] ? Number(m[3]) : null) : Number(m[1]) };
			}
		}
		return null;
	}

	private take(length: number, min: number, max: number | null) {
		this.i += length;
		return { kind: "repeat" as const, min, max };
	}

	private atom(atStart: boolean): RegexPart {
		const { src, ere } = this;
		const c = src[this.i];
		if (c === "^" && (ere || atStart)) return this.step({ kind: "start" });
		if (c === "$") {
			const next = this.i + 1;
			if (ere || next === src.length || src.startsWith(this.close, next) || src.startsWith(this.bar, next))
				return this.step({ kind: "end" });
		}
		if (c === ".") return this.step({ kind: "any" });
		if (c === "\n") return this.step({ kind: "newline" });
		if (c === "[") return this.set();
		if (this.at(ere ? "(" : "\\(")) {
			this.i += ere ? 1 : 2;
			const parts = this.alternation();
			if (this.at(this.close)) this.i += this.close.length;
			return { kind: "group", parts };
		}
		if (c === "\\" && this.i + 1 < src.length) {
			const e = src[this.i + 1];
			this.i += 2;
			if (/[1-9]/.test(e)) return { kind: "backref", n: Number(e) };
			if (/[.*[\]\\/^$+?(){}|]/.test(e)) return { kind: "text", text: e };
			return { kind: "raw", text: `\\${e}` }; // \w, \b, \< and the like
		}
		return this.step({ kind: "text", text: c });
	}

	private step(part: RegexPart): RegexPart {
		this.i++;
		return part;
	}

	/** A bracket expression: its single characters, ranges and POSIX class names. */
	private set(): RegexPart {
		const end = bracketEnd(this.src, this.i);
		let body = this.src.slice(this.i + 1, end - 1);
		this.i = end;
		const negated = body.startsWith("^");
		if (negated) body = body.slice(1);
		const items: string[] = [];
		for (let k = 0; k < body.length;) {
			const cls = body.slice(k).match(/^\[([:.=])(.*?)\1\]/);
			if (cls) {
				items.push(cls[2]);
				k += cls[0].length;
			} else if (body[k + 1] === "-" && k + 2 < body.length) {
				items.push(body.slice(k, k + 3));
				k += 3;
			} else items.push(body[k++]);
		}
		return { kind: "set", items, negated };
	}
}

// shortcut: a literal & or \N in the replacement reads as a reference (sed prints the replacement raw); upgrade by
// printing it escaped in sed-wasm/trace.patch.
/** Parts of a printed s replacement: \N = group, & = whole match, \n = newline, \U \L \u \l \E kept raw. */
function parseReplacement(printed: string): ReplPart[] {
	const parts: ReplPart[] = [];
	const push = (part: ReplPart) => {
		const last = parts[parts.length - 1];
		if (part.kind === "text" && last?.kind === "text") last.text += part.text;
		else parts.push(part);
	};
	for (let k = 0; k < printed.length; k++) {
		const c = printed[k];
		if (c === "&") push({ kind: "match" });
		else if (c === "\\" && k + 1 < printed.length) {
			const e = printed[++k];
			if (/[0-9]/.test(e)) push({ kind: "group", n: Number(e) });
			else if (/[ULulE]/.test(e)) push({ kind: "raw", text: `\\${e}` });
			else push({ kind: "text", text: e === "n" ? "\n" : e });
		} else push({ kind: "text", text: c });
	}
	return parts;
}
