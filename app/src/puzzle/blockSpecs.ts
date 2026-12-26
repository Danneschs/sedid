import type { Texts } from "../cs";
import type { Command } from "../shared/sed/commands";
import { bracketEnd } from "../shared/sed/regex";
import { defineBlock, type BlockSpec, type ParamField, type ParamLabel, type ParamSpec } from "./blockSpec";

/**
 * Escapes text for one part of an s command or a /regex/ address: an unescaped / delimiter, a lone backslash at the
 * end (it would escape the closing /) and newlines (GNU sed reads \n as a newline). Escape pairs like \/ stay as typed,
 * and so does a bracket expression of a `regex` ([^/] must not become [^\/], which also matches a backslash).
 */
function escapePart(text: string, regex = false) {
	let out = "";
	for (let i = 0; i < text.length;) {
		const c = text[i];
		const end = c === "\\" ? i + 2 : regex && c === "[" ? bracketEnd(text, i) : i + 1;
		if (c === "\\" && end > text.length) out += "\\\\";
		else if (end > i + 1) out += text.slice(i, end);
		else out += c === "/" ? "\\/" : c === "\n" ? "\\n" : c;
		i = end;
	}
	return out;
}

/** Escapes a y character set: its characters are literal, so a backslash is doubled too. */
const escapeChars = (text: string) => escapePart(text.replaceAll("\\", "\\\\"));

/** Keeps only digits (line width, exit code). */
const keepDigits = (text: string) => text.replace(/\D/g, "");

/** Keeps a line number sed takes: digits without leading zeros (line 0 is an error). */
const keepLine = (text: string) => keepDigits(text).replace(/^0+/, "");

/** Keeps a line number, or $ (the last line) when typed last. */
const keepLineOrLast = (text: string) => (text.endsWith("$") ? "$" : keepLine(text));

/** Range `from,to`, or just `from` without an end. */
const withEnd = (from: string, to: string) => (to ? `${from},${to}` : from);

/**
 * Inner blocks in braces after the address, with `!` when `not` is "TRUE" (the except box); braces even for one
 * command, since some take no address (`:`, `#`) or only one (`q`). No address, no `!`: a bare `!{` runs on no line.
 */
const wrap = (address: string, body: string, not = "FALSE") =>
	`${address}${address && not === "TRUE" ? "!" : ""}{${body}}`;

/** The except box of an address block: the inner blocks run on every line but the addressed ones. */
const except: ParamSpec = { label: (t) => t.puzzle.except, field: "check" };

/** Removes what ends a label in GNU sed: a blank, newline, `;`, `}` and `#`. */
const keepLabel = (text: string) => text.replace(/[ \t\n;}#]/g, "");

/** Command with an optional argument after a space. */
const withArg = (command: string, arg: string) => (arg ? `${command} ${arg}` : command);

/** Block of a command without parameters. */
const plain = (command: string) => defineBlock({ params: {}, code: () => command });

/** Block of a command with one optional number (l width, q/Q exit code). */
const withNumber = (command: string, label: ParamLabel) =>
	defineBlock({ params: { n: { label, validate: keepDigits } }, code: (v) => withArg(command, v.n) });

/** Block of a jump to a label picked from the `:` blocks; without a label it jumps to the end of the script. */
const jump = (command: string, label: ParamLabel) =>
	defineBlock({ params: { label: { label, field: "label" } }, code: (v) => withArg(command, v.label) });

/** Block of a command whose text runs to the end of the line (a, i, c). */
const text = (command: string, label: ParamLabel) =>
	defineBlock({ params: { text: { label } }, endsLine: true, code: (v) => `${command} ${v.text}` });

/** Block of a file command; the file name runs to the end of the line. Read files are picked ("file"), written ones typed. */
const file = (command: string, label: ParamLabel, field: ParamField) =>
	defineBlock({ params: { file: { label, field } }, endsLine: true, code: (v) => `${command} ${v.file}` });

/** Every command the puzzle offers. Adding a command = one entry here (+ its texts in cs.ts and en.ts). */
export const blockSpecs = {
	// edit
	s: defineBlock({
		params: {
			pattern: { label: (t) => t.argLabels.s.pattern },
			replacement: { label: (t) => t.argLabels.s.replacement },
			flags: { label: (t) => t.argLabels.s.flags, field: "flags" },
		},
		code: (v) => `s/${escapePart(v.pattern, true)}/${escapePart(v.replacement)}/${v.flags}`,
	}),
	y: defineBlock({
		params: { source: { label: (t) => t.argLabels.y.source }, target: { label: (t) => t.argLabels.y.target } },
		code: (v) => `y/${escapeChars(v.source)}/${escapeChars(v.target)}/`,
	}),
	a: text("a", (t) => t.argLabels.a.text),
	i: text("i", (t) => t.argLabels.i.text),
	c: text("c", (t) => t.argLabels.c.text),

	// print
	p: plain("p"),
	P: plain("P"),
	l: withNumber("l", (t) => t.argLabels.l.width),
	"=": plain("="),
	F: plain("F"),

	// hold
	h: plain("h"),
	H: plain("H"),
	g: plain("g"),
	G: plain("G"),
	x: plain("x"),

	// flow
	n: plain("n"),
	N: plain("N"),
	d: plain("d"),
	D: plain("D"),
	q: withNumber("q", (t) => t.argLabels.q.exitCode),
	Q: withNumber("Q", (t) => t.argLabels.Q.exitCode),
	z: plain("z"),

	// jump
	b: jump("b", (t) => t.argLabels.b.label),
	t: jump("t", (t) => t.argLabels.t.label),
	T: jump("T", (t) => t.argLabels.T.label),
	":": defineBlock({
		params: { name: { label: (t) => t.argLabels[":"].name, validate: keepLabel } },
		code: (v) => `:${v.name}`,
	}),

	// file
	r: file("r", (t) => t.argLabels.r.file, "file"),
	R: file("R", (t) => t.argLabels.R.file, "file"),
	w: file("w", (t) => t.argLabels.w.file, "text"),
	W: file("W", (t) => t.argLabels.W.file, "text"),
	// Without a command, e runs the pattern space as a command.
	e: defineBlock({
		params: { command: { label: (t) => t.argLabels.e.command } },
		endsLine: true,
		code: (v) => withArg("e", v.command),
	}),

	// struct
	"{": defineBlock({ params: {}, body: true, code: (_, body) => wrap("", body) }),
	// The space keeps "#n" on the first line from turning into the -n option.
	"#": defineBlock({
		params: { text: { label: (t) => t.argLabels["#"].text } },
		endsLine: true,
		code: (v) => `# ${v.text}`,
	}),
	v: defineBlock({
		params: { version: { label: (t) => t.argLabels.v.version, validate: (t) => t.replace(/[^0-9.]/g, "") } },
		code: (v) => withArg("v", v.version),
	}),
} satisfies Record<Command, BlockSpec>;

/** Kind of a block that is not one sed command (an address or custom code); its texts are puzzle.extras[kind]. */
export type ExtraKind = keyof Texts["puzzle"]["extras"];

/**
 * Blocks that are not one sed command. Address blocks: the blocks inside run only on the lines the address picks; an
 * empty field leaves the address out. raw: a piece of script the blocks cannot express, written as it is.
 */
export const extraSpecs = {
	line: defineBlock({
		params: { n: { label: (t) => t.puzzle.extras.line.number, initial: "1", validate: keepLine }, not: except },
		body: true,
		codeLabel: "N",
		code: (v, body) => wrap(v.n, body, v.not),
	}),
	range: defineBlock({
		params: {
			from: { label: (t) => t.puzzle.extras.range.from, initial: "1", validate: keepLine },
			to: { label: (t) => t.puzzle.extras.range.to, initial: "$", validate: keepLineOrLast },
			not: except,
		},
		body: true,
		codeLabel: "N,M",
		// Without a start there is no range; without an end it is the start line alone.
		code: (v, body) => wrap(v.from && withEnd(v.from, v.to), body, v.not),
	}),
	pattern: defineBlock({
		params: {
			pattern: { label: (t) => t.puzzle.extras.pattern.pattern },
			flags: { label: (t) => t.argLabels.s.flags, field: "addressFlags" },
			not: except,
		},
		body: true,
		codeLabel: "/…/",
		code: (v, body) => wrap(v.pattern && `/${escapePart(v.pattern, true)}/${v.flags}`, body, v.not),
	}),
	last: defineBlock({
		params: { not: except },
		body: true,
		codeLabel: "$",
		code: (v, body) => wrap("$", body, v.not),
	}),
	// The code ends its line: it may hold a command that does (a, r, w…), and a newline is a valid separator anyway.
	raw: defineBlock({
		params: { code: { label: (t) => t.puzzle.extras.raw.code } },
		endsLine: true,
		codeLabel: "…",
		code: (v) => v.code,
	}),
} satisfies Record<ExtraKind, BlockSpec>;
