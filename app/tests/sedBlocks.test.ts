import * as Blockly from "blockly/core";
import { describe, expect, it } from "vitest";
import { sedBlocks } from "../src/puzzle/SedBlocks";

/** Block state of a sed command or address block with field values, and the next block in its stack. */
const block = (key: string, fields: Record<string, string>, next?: object, inner?: object) => ({
	type: `sed_${key}`,
	fields,
	...(next && { next: { block: next } }),
	...(inner && { inputs: { BODY: { block: inner } } }),
});

/** Script of a workspace loaded from one stack, as after undo, paste or duplicate. */
function reload(stack: object) {
	sedBlocks.setLanguage("cs");
	const workspace = new Blockly.Workspace();
	Blockly.serialization.workspaces.load({ blocks: { languageVersion: 0, blocks: [stack] } }, workspace);
	return sedBlocks.script(workspace);
}

describe("select fields when a block is loaded", () => {
	it("keep a jump to a label defined later in the stack", () => {
		expect(reload(block("b", { label: "end" }, block(":", { name: "end" })))).toBe("b end;:end");
	});

	it("keep a jump to a label that is gone and a file that is not among the tabs", () => {
		expect(reload(block("t", { label: "gone" }, block("r", { file: "old.txt" })))).toBe("t gone;r old.txt");
	});
});

describe("address blocks", () => {
	const inner = block("s", { pattern: "a", replacement: "b", flags: "" }, block("p", {}));

	it("put the address before the inner blocks in braces", () => {
		expect(reload(block("line", { n: "3" }, undefined, inner))).toBe("3{s/a/b/;p}");
		expect(reload(block("range", { from: "2", to: "$" }, undefined, block("q", { n: "" })))).toBe("2,${q}");
		expect(reload(block("pattern", { pattern: "a/b" }, undefined, block("d", {})))).toBe("/a\\/b/{d}");
		expect(reload(block("last", {}, block("p", {}), block(":", { name: "x" })))).toBe("${:x};p");
	});

	it("leave the address out when its field is empty", () => {
		expect(reload(block("line", { n: "" }, undefined, inner))).toBe("{s/a/b/;p}");
		expect(reload(block("range", { from: "", to: "4" }, undefined, inner))).toBe("{s/a/b/;p}");
		expect(reload(block("range", { from: "2", to: "" }, undefined, inner))).toBe("2{s/a/b/;p}");
	});
});
