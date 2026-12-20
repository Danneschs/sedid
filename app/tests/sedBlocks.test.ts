import * as Blockly from "blockly/core";
import { describe, expect, it } from "vitest";
import { sedBlocks } from "../src/puzzle/SedBlocks";

/** Block state of a sed command block with field values, and the next block in its stack. */
const block = (command: string, fields: Record<string, string>, next?: object) => ({
	type: `sed_${command}`,
	fields,
	...(next && { next: { block: next } }),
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
