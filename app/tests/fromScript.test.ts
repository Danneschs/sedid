import * as Blockly from "blockly/core";
import { describe, expect, it } from "vitest";
import type { Example } from "../src/guide/types";
import { blocksFromScript } from "../src/puzzle/fromScript";
import { parseCommand } from "../src/puzzle/sedCommand";
import { sedBlocks, shellCommand } from "../src/puzzle/SedBlocks";
import { texts } from "../src/shared/lang";
import { record } from "../src/shared/sed/record";

/** Block types of a workspace and the script the blocks build again. */
function rebuild(script: string) {
	sedBlocks.setLanguage("cs");
	const workspace = new Blockly.Workspace();
	Blockly.serialization.workspaces.load(blocksFromScript(script), workspace);
	return {
		types: workspace.getAllBlocks(true).map((b) => b.type.slice(4)),
		script: sedBlocks.script(workspace),
	};
}

describe("blocksFromScript", () => {
	it("turns commands into their blocks", () => {
		expect(rebuild("s/a\\/b/c/2g;y/ab/xy/;p")).toEqual({
			types: ["s", "y", "p"],
			script: "s/a\\/b/c/g2;y/ab/xy/;p",
		});
		expect(rebuild(":a;N;ta;b;T x")).toEqual({ types: [":", "N", "t", "b", "T"], script: ":a;N;t a;b;T x" });
		expect(rebuild("1h;3q5;l 4;$=;v 4.2").script).toBe("1{h};3{q 5};l 4;${=};v 4.2");
		expect(rebuild("2a  konec\ni\\\nnový\nr vstup.txt\nw out.txt\ne\n# pozn.").script).toBe(
			"2{a konec\n};i nový\nr vstup.txt\nw out.txt\ne\n# pozn.",
		);
	});

	it("turns addresses into address blocks around the command or the braces", () => {
		expect(rebuild("2,4{s/^/> /;p}")).toEqual({ types: ["range", "s", "p"], script: "2,4{s/^/> /;p}" });
		expect(rebuild("/pes/p;$!N").types).toEqual(["pattern", "p", "last", "N"]);
		expect(rebuild("{p};\\|a/b|d").script).toBe("{p};/a\\/b/{d}");
	});

	it("turns a negated address (!) into an address block with its except box ticked", () => {
		expect(rebuild("1!G;$ !d;/kočka/!{p};2,$!s/a/b/").script).toBe("1!{G};$!{d};/kočka/!{p};2,$!{s/a/b/}");
	});

	it("keeps what blocks cannot express as custom code, as it was written", () => {
		expect(rebuild("0~3p;/x/I,+2l 5;s/a/b/w out\ns/a/b/pe;$a\\\nx\\\ny").script).toBe(
			"0~3p\n/x/I,+2l 5\ns/a/b/w out\ns/a/b/pe\n$a\\\nx\\\ny",
		);
		expect(rebuild("2 ~ 3 s/a/;/;/a/,/b/I d;2,+ 1s/a/;/").script).toBe("2 ~ 3 s/a/;/\n/a/,/b/I d\n2,+ 1s/a/;/");
	});

	it("leaves out #n at the very start (parseCommand turns it into -n), but keeps the text of a longer comment", () => {
		expect(rebuild("#n\np")).toEqual({ types: ["p"], script: "p" });
		expect(rebuild("#n").types).toEqual([]);
		expect(rebuild("#nop\np")).toEqual({ types: ["#", "p"], script: "# nop\np" });
		expect(rebuild("#n;p\np").script).toBe("# n;p\np");
		expect(rebuild(" #n\np").script).toBe("# n\np");
		expect(rebuild("#n\n#n\np").script).toBe("# n\np");
	});

	it("turns the flags I and M of a pattern address into the block's flags", () => {
		expect(rebuild("/x/Id;/x/M{p};\\,a/b,Ip;/x/MI!p")).toEqual({
			types: ["pattern", "d", "pattern", "p", "pattern", "p", "pattern", "p"],
			script: "/x/I{d};/x/M{p};/a\\/b/I{p};/x/IM!{p}",
		});
		// blanks before and between the flags, a repeated flag
		expect(rebuild("/x/ I s/x/a;b/i;/x/I M!d;/x/IIp").script).toBe("/x/I{s/x/a;b/i};/x/IM!{d};/x/I{p}");
	});

	it("reads the text of e to the first newline without a backslash before it", () => {
		expect(rebuild("1e echo a\\\necho b\np")).toEqual({ types: ["raw", "p"], script: "1e echo a\\\necho b\np" });
		expect(rebuild("e echo a\\\\\np").types).toEqual(["raw", "p"]);
		expect(rebuild("e\\\necho b\np")).toEqual({ types: ["e", "p"], script: "e echo b\np" });
		expect(rebuild("e\\\n\np").types).toEqual(["raw", "p"]);
		expect(rebuild("e  \np;e date;p")).toEqual({ types: ["e", "p", "e"], script: "e\np;e date;p" });
	});

	it("ends the text of a, i and c at a newline after an escaped backslash", () => {
		expect(rebuild("1{a x\\\\\n};p").types).toEqual(["line", "raw", "p"]);
		expect(rebuild("a\\\\\np").types).toEqual(["raw", "p"]);
	});

	it("ends a label at # too", () => {
		expect(rebuild("ba#x\np;:a#y")).toEqual({ types: ["b", "#", "p", ":", "#"], script: "b a;# x\np;:a;# y" });
		expect(rebuild("t#x\nTa# y\n:a\nv4.2#z").script).toBe("t;# x\nT a;# y\n:a;v 4.2;# z");
	});

	it("keeps ! without an address and a version the block cannot hold as custom code", () => {
		expect(rebuild("!s/a;b/X/;p")).toEqual({ types: ["raw", "p"], script: "!s/a;b/X/\np" });
		expect(rebuild("v 4,2;p")).toEqual({ types: ["raw", "p"], script: "v 4,2\np" });
	});

	it("gives an empty workspace for an empty script", () => {
		expect(rebuild(" ;\n").types).toEqual([]);
	});
});

/** Output of sed with the script on `input`, and the same for the script and options rebuilt from its blocks. */
async function outputs(script: string, input: string) {
	const files = [{ name: "in.txt", text: input }];
	const run = async (command: string) => {
		const r = await record(`${command} in.txt`, files);
		return "sed" in r ? `${r.recording?.output ?? ""}|${r.sed.stderr}` : "refused";
	};
	const command = shellCommand(script);
	const parsed = parseCommand(command);
	if (!("script" in parsed)) throw new Error(`refused: ${JSON.stringify(parsed)}`);
	return [await run(command), await run(shellCommand(rebuild(parsed.script).script, parsed.options))];
}

describe("tricky scripts keep their meaning", () => {
	it.each([
		[
			"a / in brackets does not end the regex",
			["s/[^/]*$//", "s/.*[/]//", "s/[[:alpha:]/]/Z/g", "s/[]/]/Z/", "/[/]/d"],
		],
		["s flags may have blanks between them", ["s/a/b/g p", "s/a/b/ g", "s/a/b/ 2"]],
		["an empty regex address reuses the last regex", ["/x/p;//d"]],
		["#n at the very start is the -n option, whatever follows on the line", ["#n\np", "#nfoo\np", "#n;p\np"]],
		["#n elsewhere is a comment", [" #n\np", "p\n#n", "#n\n#n\n1p", "{#n\np}"]],
		[
			"an address with flags picks the same lines",
			["/X/Id", "/X/ I !d", "/x/I M s/x/a;b/", "\\,A/B,Id", "$!N;/^X/M!d", "/X/I,/B/ I d", "2 ~ 2 s/./;/"],
		],
		["the text of e goes on after a backslash", ["1e echo a\\\necho b", "1{e a\\\\\n};p", "1e\\\necho b", "1e\nd"]],
		["a label ends at #", ["ba#x\np;:a", ":a#x\n$!{N;ba#y\n};s/\\n/,/g"]],
		[
			"blanks and newlines at the end of a text or a label stay",
			["1a foo  \np", "1a x\\ \np", "1e echo a\\ \np", "1a\\\n", "1e\\\n", "ba\r;p;:a\r"],
		],
		["! without an address keeps its command whole", ["!s/a;b/X/", "!e echo hi;p"]],
		["a text starting with a backslash keeps it", ["a\\\\foo", "a\\\n\\\\x"]],
		["\\& stays a literal & with & as the delimiter", ["s&a&[\\&]&"]],
		["a negated address keeps its lines", ["1!G;h;$!d", "$!N;P;D", "/a/!d", "2,3!s/./X/"]],
		["an escaped delimiter in brackets keeps its backslash", ["s|[\\|]|X|", "\\%[\\%]%d", "s,[\\,],Y,"]],
		["c on a range prints its text once, at the end", ["2,4c X", "1,3c\\\nX"]],
	])("%s", async (_, scripts) => {
		for (const script of scripts) {
			const [before, after] = await outputs(script, "a/b c\nx a\nab]/\na\\b|c%,\n");
			expect(after, script).toBe(before);
		}
	});

	it("reads blanks around the comma of a range", () => {
		expect(rebuild("1 , 3{p;p}").types).toEqual(["range", "p", "p"]);
	});
});

/** Every guide example of both languages (lessons and reference), with the file it reads. */
const examples = Object.values(texts).flatMap((t) =>
	[
		...t.guide.lessons.flatMap((l) =>
			l.blocks.flatMap((b): Example[] => (typeof b === "object" && b.example ? [b.example] : [])),
		),
		...Object.values(t.guide.reference.examples).map((ex) => ex!),
	].map((ex) => ({ ...ex, file: t.guide.exampleFile })),
);

describe("guide examples through the puzzle", () => {
	it.each(examples.map((ex) => [ex.command, ex] as const))("%s gives the same output", async (_, ex) => {
		const parsed = parseCommand(ex.command);
		if (!("script" in parsed)) throw new Error(`refused: ${JSON.stringify(parsed)}`);
		const again = `${shellCommand(rebuild(parsed.script).script, parsed.options)} ${ex.file}`;
		const files = [{ name: ex.file, text: ex.input }];
		const [before, after] = [await record(ex.command, files), await record(again, files)];
		if (!("sed" in before) || !("sed" in after)) throw new Error("refused by the shell");
		expect(after.sed.stderr).toBe(before.sed.stderr);
		expect(after.recording?.output).toBe(before.recording?.output);
	});
});
