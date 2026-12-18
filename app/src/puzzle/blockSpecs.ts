import type { Command } from "../shared/sed/commands";
import { defineBlock, type BlockSpec, type ParamLabel } from "./blockSpec";

/** Escapes text for one part of an s command: the / delimiter and newlines (GNU sed reads \n as a newline). */
const escapePart = (text: string) => text.replaceAll("/", "\\/").replaceAll("\n", "\\n");

/** Escapes a y character set: its characters are literal, so a backslash is doubled too. */
const escapeChars = (text: string) => escapePart(text.replaceAll("\\", "\\\\"));

/** Keeps only the s flags the puzzle allows (the w flag needs a file name, so it is left out). */
const keepFlags = (text: string) => text.replace(/[^gpiImMe0-9]/g, "");

/** Keeps only digits (line width, exit code). */
const keepDigits = (text: string) => text.replace(/\D/g, "");

/** Removes what ends a label in GNU sed: whitespace and ';'. */
const keepLabel = (text: string) => text.replace(/[\s;]/g, "");

/** Command with an optional argument after a space. */
const withArg = (command: string, arg: string) => (arg ? `${command} ${arg}` : command);

/** Block of a command without parameters. */
const plain = (command: string) => defineBlock({ params: {}, code: () => command });

/** Block of a command with one optional number (l width, q/Q exit code). */
const withNumber = (command: string, label: ParamLabel) =>
	defineBlock({ params: { n: { label, validate: keepDigits } }, code: (v) => withArg(command, v.n) });

/** Block of a jump; without a label it jumps to the end of the script. */
const jump = (command: string, label: ParamLabel) =>
	defineBlock({ params: { label: { label, validate: keepLabel } }, code: (v) => withArg(command, v.label) });

/** Block of a command whose text runs to the end of the line (a, i, c). */
const text = (command: string, label: ParamLabel) =>
	defineBlock({ params: { text: { label } }, endsLine: true, code: (v) => `${command} ${v.text}` });

/** Block of a file command; the file name runs to the end of the line. */
const file = (command: string, label: ParamLabel) =>
	defineBlock({ params: { file: { label } }, endsLine: true, code: (v) => `${command} ${v.file}` });

/** Every command the puzzle offers. Adding a command = one entry here (+ its texts in cs.ts and en.ts). */
export const blockSpecs = {
	// edit
	s: defineBlock({
		params: {
			pattern: { label: (t) => t.argLabels.s.pattern },
			replacement: { label: (t) => t.argLabels.s.replacement },
			flags: { label: (t) => t.argLabels.s.flags, validate: keepFlags },
		},
		code: (v) => `s/${escapePart(v.pattern)}/${escapePart(v.replacement)}/${v.flags}`,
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
	r: file("r", (t) => t.argLabels.r.file),
	R: file("R", (t) => t.argLabels.R.file),
	w: file("w", (t) => t.argLabels.w.file),
	W: file("W", (t) => t.argLabels.W.file),
	// Without a command, e runs the pattern space as a command.
	e: defineBlock({
		params: { command: { label: (t) => t.argLabels.e.command } },
		endsLine: true,
		code: (v) => withArg("e", v.command),
	}),

	// struct
	"{": defineBlock({ params: {}, body: true, code: (_, body) => `{${body}}` }),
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
