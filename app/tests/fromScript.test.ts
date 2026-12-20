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
		expect(rebuild("/pes/p;$!N").types).toEqual(["pattern", "p", "raw"]);
		expect(rebuild("{p};\\|a/b|d").script).toBe("{p};/a\\/b/{d}");
	});

	it("keeps what blocks cannot express as custom code, as it was written", () => {
		expect(rebuild("1!G;0~3p;/x/I,+2l 5;s/a/b/w out\ns/a/b/pe;$a\\\nx\\\ny").script).toBe(
			"1!G\n0~3p\n/x/I,+2l 5\ns/a/b/w out\ns/a/b/pe\n$a\\\nx\\\ny",
		);
		expect(rebuild("#n\np").types).toEqual(["raw", "p"]);
	});

	it("gives an empty workspace for an empty script", () => {
		expect(rebuild(" ;\n").types).toEqual([]);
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
