import { describe, expect, it } from "vitest";
import { describeCommand, type RegexPart } from "../src/shared/sed/describe";
import { texts } from "../src/shared/lang";
import { record } from "../src/shared/sed/record";
import { quoteWord } from "../src/shared/sed/shell";

// The regex reading of describeCommand checked against real sed: from the parts we read, build texts the regex should
// match as a whole, and let sed-wasm confirm it (sed -z 's/RE/X/' on exactly that text prints X).

/** Regexes as a user writes them in s/…/X/: BRE, or ERE (-E) when `ere` is set. */
const CORPUS: { re: string; ere?: boolean }[] = [
	{ re: "pes" },
	{ re: "a+" },
	{ re: "a\\+" },
	{ re: "a\\?b" },
	{ re: "*a" },
	{ re: "^*a" },
	{ re: "a\\{2,3\\}" },
	{ re: "a\\{,2\\}b" },
	{ re: "^a\\{2,3\\}$" },
	{ re: "[^a-z]" },
	{ re: "^[[:digit:]]\\+$" },
	{ re: "[a-c]\\{2\\}" },
	{ re: "\\(ab\\)\\1" },
	{ re: "a\\|b" },
	{ re: "\\(a\\|bc\\)*d" },
	{ re: "^.*\\n" },
	{ re: "x*" },
	{ re: "a.b$" },
	{ re: "a+", ere: true },
	{ re: "a\\+", ere: true },
	{ re: "a?b", ere: true },
	{ re: "a{2,3}", ere: true },
	{ re: "a{,2}b", ere: true },
	{ re: "^(ab)+c$", ere: true },
	{ re: "(ab)\\1", ere: true },
	{ re: "a|b", ere: true },
	{ re: "(a|bc)+d", ere: true },
	{ re: "^(x|y)z$", ere: true },
	{ re: "[[:alpha:]]+[0-9]", ere: true },
	{ re: "\\(ab", ere: true },
	{ re: "([^ ]+) ([^ ]+)", ere: true },
	{ re: "\\w\\+" },
	{ re: "a\\sb" },
	{ re: "\\S\\W" },
	{ re: "^\\w\\{2\\}$" },
	{ re: "\\w+\\s\\w+", ere: true },
	{ re: "^\\s*\\S+$", ere: true },
];

/** A character each GNU class escape is sure to match; zero-width ones (\b, \<, …) build nothing. */
const ESCAPES: Record<string, string> = { "\\w": "a", "\\W": "!", "\\s": " ", "\\S": "a" };

/** A character a POSIX class (C locale, ASCII) is sure to contain or not. */
const CLASSES: Record<string, RegExp> = {
	digit: /[0-9]/,
	alpha: /[A-Za-z]/,
	alnum: /[A-Za-z0-9]/,
	upper: /[A-Z]/,
	lower: /[a-z]/,
	space: /[ \t\n\v\f\r]/,
	blank: /[ \t]/,
	punct: /[!-/:-@[-`{-~]/,
	xdigit: /[0-9A-Fa-f]/,
	// oxlint-disable-next-line no-control-regex -- the cntrl class is control characters
	cntrl: /[\x00-\x1f\x7f]/,
	graph: /[!-~]/,
	print: /[ -~]/,
};
const CANDIDATES = ["a", "A", "5", "!", " ", "f", "q", "Q", "7", "_", "~", "\t", "\x01"];

/** Whether character c is one of a set's items (single character, range "a-z" or class name). */
const inItem = (c: string, item: string) =>
	item.length === 1
		? c === item
		: /^.-.$/s.test(item)
			? c >= item[0] && c <= item[2]
			: (CLASSES[item]?.test(c) ?? false);

/** How a sample is built: every repeat at its fewest (or more) copies, option k of every alternation. */
type Mode = { upper: boolean; option: number; fewer?: RegexPart };

/** A text the parts match as a whole under `mode`; null when the parts hold something this test cannot build. */
function sample(parts: RegexPart[], mode: Mode): string | null {
	// groups are numbered in the order their parentheses open, as sed numbers them
	const numbers = new Map<RegexPart, number>();
	const number = (ps: RegexPart[]) =>
		ps.forEach((p) => {
			if (p.kind === "group") {
				numbers.set(p, numbers.size + 1);
				number(p.parts);
			} else if (p.kind === "repeat") number([p.part]);
			else if (p.kind === "or") p.options.forEach(number);
		});
	number(parts);
	const groups: string[] = [];

	const seq = (ps: RegexPart[]): string | null => {
		let out = "";
		for (const p of ps) {
			const s = one(p);
			if (s === null) return null;
			out += s;
		}
		return out;
	};
	const one = (p: RegexPart): string | null => {
		switch (p.kind) {
			case "text":
				return p.text;
			case "start":
			case "end":
				return "";
			case "any":
				return "x";
			case "newline":
				return "\n";
			case "set": {
				const c = CANDIDATES.find((c) => p.items.some((i) => inItem(c, i)) !== p.negated);
				if (p.negated) return c ?? null;
				const first = p.items[0];
				return first.length === 1 ? first : /^.-.$/s.test(first) ? first[0] : (c ?? null);
			}
			case "repeat": {
				const n = mode.fewer === p ? p.min - 1 : mode.upper ? Math.min(p.max ?? p.min + 1, p.min + 2) : p.min;
				const s = one(p.part);
				return s === null ? null : s.repeat(n);
			}
			case "group": {
				const s = seq(p.parts);
				if (s !== null) groups[numbers.get(p)!] = s;
				return s;
			}
			case "or":
				return seq(p.options[Math.min(mode.option, p.options.length - 1)]);
			case "backref":
				return groups[p.n] ?? null;
			case "raw":
				return ESCAPES[p.text] ?? null;
		}
	};
	return seq(parts);
}

/** Every part of a regex, nested ones too. */
const allParts = (ps: RegexPart[]): RegexPart[] =>
	ps.flatMap((p) => [
		p,
		...(p.kind === "group" ? allParts(p.parts) : []),
		...(p.kind === "repeat" ? allParts([p.part]) : []),
		...(p.kind === "or" ? p.options.flatMap(allParts) : []),
	]);

/** End of a printed regex starting at `from`: the first "/" that is not escaped. */
function regexEnd(code: string, from: number) {
	for (let i = from; i < code.length; i++) {
		if (code[i] === "\\") i++;
		else if (code[i] === "/") return i;
	}
	return code.length;
}

/** The regex as written in a script, from sed's debug print (which doubles every backslash; \/ and \n stay). */
const source = (printed: string) => printed.replace(/\\(.)/gs, (m, c: string) => (c === "\\" ? "\\" : m));

/** The printed regexes of a program entry: of a single regex address and of an s command. */
function printedRegexes(code: string, letter: string) {
	const found: string[] = [];
	let after = 0;
	if (code.startsWith("/")) {
		after = regexEnd(code, 1);
		found.push(code.slice(1, after));
	}
	if (letter === "s") {
		const at = code.indexOf("s/", after);
		found.push(code.slice(at + 2, regexEnd(code, at + 2)));
	}
	return found;
}

/** The regexes of every guide example in both languages, as written: [where, regex, extended]. */
async function guideRegexes() {
	const list: { where: string; re: string; ere: boolean; parts?: RegexPart[] | null }[] = [];
	for (const [lang, t] of Object.entries(texts)) {
		const examples = [
			...t.guide.lessons.flatMap((l) =>
				l.blocks.flatMap((b) => (typeof b === "object" && b.example ? [b.example] : [])),
			),
			...Object.values(t.guide.reference.examples).flatMap((e) => (e ? [e] : [])),
		];
		for (const ex of examples) {
			const r = await record(ex.command, [{ name: t.guide.exampleFile, text: ex.input }]);
			if (!("sed" in r) || !r.recording) continue;
			const { program, letters, extended } = r.recording;
			program.forEach((code, i) => {
				const detail = describeCommand(code, letters[i], extended);
				if (!detail?.address && !detail?.s) return;
				const parts = [detail.address?.regex, detail.s?.regex].filter((x) => x !== undefined);
				printedRegexes(code, letters[i]).forEach((printed, k) => {
					if (printed)
						list.push({
							where: `${lang}: ${ex.command}`,
							re: source(printed),
							ere: extended,
							parts: parts[k],
						});
				});
			});
		}
	}
	// the same regex in several examples is checked once
	return list.filter((x, i) => list.findIndex((y) => y.re === x.re && y.ere === x.ere) === i);
}

/** What sed -z 's/RE/X/' prints on exactly `text`, and the regex as describeCommand reads sed's print of it. */
async function run(re: string, ere: boolean, text: string) {
	const command = `sed -z ${ere ? "-E " : ""}${quoteWord(`s/${re}/X/`)} in.txt`;
	const r = await record(command, [{ name: "in.txt", text }]);
	if (!("sed" in r) || !r.recording) throw new Error(`sed did not run: ${command}`);
	const regex = describeCommand(r.recording.program[0], "s", ere)?.s?.regex ?? null;
	return { output: r.recording.output, regex };
}

/** A regex to check; `parts` = how describeCommand read it in its guide example (guide regexes only). */
type Case = { where: string; re: string; ere: boolean; parts?: RegexPart[] | null };
const cases: Case[] = [
	...CORPUS.map(({ re, ere = false }) => ({ where: "corpus", re, ere })),
	...(await guideRegexes()),
];

describe.each(cases)("$re (ERE $ere, $where)", ({ re, ere, where, parts }) => {
	it("matches, as a whole, every text built from how we read it", async () => {
		// any text is enough to get sed's print of the regex
		const { regex } = await run(re, ere, "q");
		// a regex taken from a guide example reads the same in s/…/X/ as in the example
		if (parts !== undefined) expect(regex).toEqual(parts);
		if (regex === null) return; // the empty regex reuses the last one: nothing to build
		const options = Math.max(1, ...allParts(regex).map((p) => (p.kind === "or" ? p.options.length : 1)));
		const modes: Mode[] = Array.from({ length: options }, (_, option) => [
			{ upper: false, option },
			{ upper: true, option },
		]).flat();
		const samples = [...new Set(modes.map((m) => sample(regex, m)))];
		if (samples.includes(null)) return; // a part we do not explain (\b, \w, …) is kept raw
		let checked = 0;
		for (const text of samples as string[]) {
			if (text === "") continue; // empty input: sed reads no line
			expect((await run(re, ere, text)).output, JSON.stringify(text)).toBe("X");
			checked++;
		}
		// the corpus is chosen so that sed checks every entry
		if (where === "corpus") expect(checked).toBeGreaterThan(0);
	});
	it("does not match as a whole with one required copy fewer (anchored regexes)", async () => {
		const { regex } = await run(re, ere, "q");
		if (!regex || regex[0].kind !== "start" || regex[regex.length - 1].kind !== "end") return;
		for (const p of allParts(regex)) {
			if (p.kind !== "repeat" || p.min < 1) continue;
			const text = sample(regex, { upper: false, option: 0, fewer: p });
			if (!text) continue;
			expect((await run(re, ere, text)).output, JSON.stringify(text)).not.toBe("X");
		}
	});
});
