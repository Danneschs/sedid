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
		expect(reload(block("line", { n: "3", not: "TRUE" }, undefined, block("d", {})))).toBe("3!{d}");
		expect(reload(block("pattern", { pattern: "", not: "TRUE" }, undefined, block("d", {})))).toBe("{d}");
	});

	it("write the flags of a pattern after it, only those an address takes", () => {
		const pattern = (fields: Record<string, string>) => reload(block("pattern", fields, undefined, block("d", {})));
		expect(pattern({ pattern: "a", flags: "MI" })).toBe("/a/IM{d}");
		expect(pattern({ pattern: "a", flags: "I", not: "TRUE" })).toBe("/a/I!{d}");
		expect(pattern({ pattern: "a", flags: "gi2" })).toBe("/a/I{d}");
		expect(pattern({ pattern: "", flags: "I" })).toBe("{d}");
	});

	it("keep a pattern valid when it holds backslashes", () => {
		// a lone backslash at the end becomes a literal one; an escaped / stays as typed
		expect(reload(block("pattern", { pattern: "a\\" }, undefined, block("p", {})))).toBe("/a\\\\/{p}");
		expect(reload(block("pattern", { pattern: "\\/" }, undefined, block("p", {})))).toBe("/\\//{p}");
		expect(reload(block("s", { pattern: "x\\\\/", replacement: "y\\", flags: "" }))).toBe("s/x\\\\\\//y\\\\/");
	});

	it("let the last character typed in the range end decide between a number and $", () => {
		sedBlocks.setLanguage("cs");
		const range = new Blockly.Workspace().newBlock("sed_range");
		range.setFieldValue("$5", "to");
		expect(range.getFieldValue("to")).toBe("5");
		range.setFieldValue("2$", "to");
		expect(range.getFieldValue("to")).toBe("$");
	});

	it("leave the address out when its field is empty", () => {
		expect(reload(block("line", { n: "" }, undefined, inner))).toBe("{s/a/b/;p}");
		expect(reload(block("range", { from: "", to: "4" }, undefined, inner))).toBe("{s/a/b/;p}");
		expect(reload(block("range", { from: "2", to: "" }, undefined, inner))).toBe("2{s/a/b/;p}");
	});
});

describe("the label field", () => {
	it("drops what ends a label in sed", () => {
		sedBlocks.setLanguage("cs");
		const label = new Blockly.Workspace().newBlock("sed_:");
		label.setFieldValue("a b\tc;d}e#f", "name");
		expect(label.getFieldValue("name")).toBe("abcdef");
	});
});
