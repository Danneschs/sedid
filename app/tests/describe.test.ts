import { describe, expect, it } from "vitest";
import { describeCommand, scriptCode } from "../src/shared/sed/describe";
import { record } from "../src/shared/sed/record";

// codes as sed's debug printer writes them: a real backslash in a regex doubled, "/" escaped, the replacement raw
const s = (code: string, extended = false) => describeCommand(code, "s", extended)?.s;
const text = (t: string) => ({ kind: "text", text: t });

describe("describeCommand", () => {
	it("reads a plain substitution", () => {
		expect(describeCommand("s/pes/kočka/", "s", false)).toEqual({
			s: { regex: [text("pes")], replacement: [text("kočka")], global: false, icase: false, print: false },
		});
	});
	it("reads anchors and any character", () => {
		expect(s("s/^.//")).toMatchObject({ regex: [{ kind: "start" }, { kind: "any" }], replacement: [] });
		expect(s("s/x$/y/")?.regex).toEqual([text("x"), { kind: "end" }]);
	});
	it("keeps + literal in a basic regex and repeats with it in an extended one", () => {
		expect(s("s/a+/b/")?.regex).toEqual([text("a+")]);
		expect(s("s/ab+/b/", true)?.regex).toEqual([text("a"), { kind: "repeat", part: text("b"), min: 1, max: null }]);
	});
	it("reads a basic group, a star and a reference in the replacement", () => {
		expect(s("s/\\\\(ab\\\\)*/[\\1]/g")).toMatchObject({
			regex: [{ kind: "repeat", part: { kind: "group", parts: [text("ab")] }, min: 0, max: null }],
			replacement: [text("["), { kind: "group", n: 1 }, text("]")],
			global: true,
		});
	});
	it("reads alternation and the n-th match", () => {
		expect(s("s/(pes|kočka)/X/2", true)).toMatchObject({
			regex: [{ kind: "group", parts: [{ kind: "or", options: [[text("pes")], [text("kočka")]] }] }],
			nth: 2,
		});
	});
	it("reads a bracket set with a range and a POSIX class", () => {
		expect(s("s/[^a-z[:digit:]]/_/")?.regex).toEqual([{ kind: "set", items: ["a-z", "digit"], negated: true }]);
		expect(s("s/[]\\/]/x/")?.regex).toEqual([{ kind: "set", items: ["]", "/"], negated: false }]);
	});
	it("reads a newline, an escaped slash and interval braces", () => {
		expect(s("s/\\n/ /")).toMatchObject({ regex: [{ kind: "newline" }], replacement: [text(" ")] });
		expect(s("s/a\\/b/x/")?.regex).toEqual([text("a/b")]);
		expect(s("s/a\\\\{2,3\\\\}/b/")?.regex).toEqual([{ kind: "repeat", part: text("a"), min: 2, max: 3 }]);
	});
	it("finds the end of a raw replacement from its flags", () => {
		expect(s("s/x/a/b/")?.replacement).toEqual([text("a/b")]);
		expect(s("s/x/a\\nb/")?.replacement).toEqual([text("a\nb")]);
	});
	it("reads the empty regex, & and case conversion", () => {
		expect(s("s//&&/")).toMatchObject({ regex: null, replacement: [{ kind: "match" }, { kind: "match" }] });
		expect(s("s/\\n(a|b)\\t[[:digit:]]+/\\U&/2wout", true)).toMatchObject({
			regex: [
				{ kind: "newline" },
				{ kind: "group", parts: [{ kind: "or", options: [[text("a")], [text("b")]] }] },
				text("\t"),
				{ kind: "repeat", part: { kind: "set", items: ["digit"], negated: false }, min: 1, max: null },
			],
			replacement: [{ kind: "raw", text: "\\U" }, { kind: "match" }],
			nth: 2,
		});
	});
	it("keeps an escape it does not know as raw text", () => {
		expect(s("s/\\\\bx/y/")?.regex).toEqual([{ kind: "raw", text: "\\b" }, text("x")]);
	});
	it("reads a single regex address, negated, before any command", () => {
		expect(describeCommand("/pes/I! d", "d", false)).toEqual({
			address: { regex: [text("pes")], negated: true, icase: true },
		});
		expect(describeCommand("  /x/ s/a/b/gp", "s", false)).toMatchObject({
			address: { regex: [text("x")], negated: false },
			s: { global: true, print: true },
		});
		expect(describeCommand("// p", "p", false)).toEqual({ address: { regex: null, negated: false } });
	});
	it("has nothing to say about ranges, line numbers and plain commands", () => {
		expect(describeCommand("/a/,/b/ p", "p", false)).toBeNull();
		expect(describeCommand("1,3 d", "d", false)).toBeNull();
		expect(describeCommand("N", "N", false)).toBeNull();
	});
	it("describes s after a line range, even one ending in a regex with s/ in it", () => {
		expect(s("0,/cats/ s/dog/cat/")).toMatchObject({ regex: [text("dog")], replacement: [text("cat")] });
		expect(s("1,/xs/ s/a/b/")).toMatchObject({ regex: [text("a")], replacement: [text("b")] });
		expect(describeCommand("0,/cats/ s/dog/cat/", "s", false)?.address).toBeUndefined();
		expect(s("1~2! s/a/b/")?.regex).toEqual([text("a")]);
	});
	it("keeps the I flag of an address", () => {
		expect(describeCommand("/pes/I d", "d", false)).toEqual({
			address: { regex: [text("pes")], negated: false, icase: true },
		});
	});
	it("reads rarer basic and extended spellings as sed does", () => {
		expect(s("s/a{,3}/x/", true)?.regex).toEqual([{ kind: "repeat", part: text("a"), min: 0, max: 3 }]);
		expect(s("s/\\\\+a//")?.regex).toEqual([text("+a")]);
		expect(s("s/^*//")?.regex).toEqual([{ kind: "start" }, text("*")]);
		expect(s("s/^/> /mg")).toMatchObject({ multiline: true, global: true });
	});
	it("keeps a literal backslash of the replacement", () => {
		expect(s("s/a/x\\y/")?.replacement).toEqual([text("x\\y")]);
	});
	it("splits y in halves of equal length, as sed prints its slash raw", () => {
		expect(describeCommand("y/abc/xyz/", "y", false)).toEqual({ y: { from: "abc", to: "xyz" } });
		expect(describeCommand("y/ab//xy|/", "y", false)).toEqual({ y: { from: "ab/", to: "xy|" } });
	});
	it("reads the program real sed printed", async () => {
		const r = await record("sed -E 's/\\(ab\\)+/[&]/2;/a\\/b/!y/x/y/' v", [{ name: "v", text: "a\n" }]);
		if (!("sed" in r) || !r.recording) throw new Error("no recording");
		const [first, second] = r.recording.program.map((code, i) =>
			describeCommand(code, r.recording!.letters[i], true),
		);
		// in ERE \( is a literal parenthesis
		expect(first?.s?.regex).toEqual([text("(ab"), { kind: "repeat", part: text(")"), min: 1, max: null }]);
		expect(first?.s?.replacement).toEqual([text("["), { kind: "match" }, text("]")]);
		expect(second).toEqual({ address: { regex: [text("a/b")], negated: true }, y: { from: "x", to: "y" } });
	});
});

describe("scriptCode", () => {
	it("undoubles the backslashes of regexes, keeps the replacement raw", () => {
		expect(scriptCode("s/^.*[[:digit:]]\\\\{3\\\\}x//")).toBe("s/^.*[[:digit:]]\\{3\\}x//");
		expect(scriptCode("s/\\\\(a\\\\)/\\1\\\\/g")).toBe("s/\\(a\\)/\\1\\\\/g");
		expect(scriptCode("/a\\\\.b/I,/c\\/d/! s/\\\\n/x/")).toBe("/a\\.b/I,/c\\/d/! s/\\n/x/");
		expect(scriptCode("  2 s/a\\nb/c/")).toBe("  2 s/a\\nb/c/");
		expect(scriptCode("1! G")).toBe("1! G");
	});
	it("gives back what was written, for a real sed print", async () => {
		const script = "s/\\(a\\)\\.b\\\\c\\/d/[\\1]/;/x\\{2\\}/d";
		const r = await record(`sed '${script}' v`, [{ name: "v", text: "a\n" }]);
		if (!("sed" in r) || !r.recording) throw new Error("no recording");
		expect(r.recording.program.map(scriptCode)).toEqual(["s/\\(a\\)\\.b\\\\c\\/d/[\\1]/", "/x\\{2\\}/ d"]);
	});
});
