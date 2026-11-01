// Check of the debugger's pure UI logic (zone layout): npm run check (Node runs TypeScript directly, no test library)
import { moveZone } from "./model.ts";
import type { Layout } from "../state/types.ts";

/** Equality by content (deepEqual) or object identity (same), otherwise an exception with a description. */
const assert = {
	deepEqual(actual: unknown, expected: unknown, note = "") {
		if (JSON.stringify(actual) !== JSON.stringify(expected))
			throw new Error(`${note}\n  čekáno:   ${JSON.stringify(expected)}\n  dostáno: ${JSON.stringify(actual)}`);
	},
	same(actual: unknown, expected: unknown, note = "") {
		if (actual !== expected) throw new Error(`${note}: čekán stejný objekt`);
	},
};

const layout: Layout = {
	columns: [["script", "input"], ["debugger"], ["steps"]],
	widths: [1, 2, 3],
	heights: { script: 1, input: 1, debugger: 1, steps: 1 },
	collapsed: { script: false, input: false, debugger: false, steps: false },
};

// Zones
assert.deepEqual(moveZone(layout, "input", "script", "before").columns, [["input", "script"], ["debugger"], ["steps"]]);
assert.deepEqual(moveZone(layout, "steps", "debugger", "after").columns, [
	["script", "input"],
	["debugger", "steps"],
]);
assert.deepEqual(moveZone(layout, "steps", "debugger", "after").widths, [1, 2], "prázdný sloupec zmizí i se šířkou");
assert.deepEqual(moveZone(layout, "input", "debugger", "left").columns, [
	["script"],
	["input"],
	["debugger"],
	["steps"],
]);
assert.deepEqual(moveZone(layout, "input", "debugger", "left").widths, [1, 1, 2, 3]);
assert.deepEqual(moveZone(layout, "script", "steps", "right").columns, [
	["input"],
	["debugger"],
	["steps"],
	["script"],
]);
assert.same(moveZone(layout, "steps", "steps", "left"), layout, "zóna na sebe sama");

console.log("debugger model.check: vše v pořádku");
