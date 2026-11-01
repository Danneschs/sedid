// Check of the puzzle's pure logic (piece tree, script text): npm run check (Node runs TypeScript directly, no test library)
import { moveNode, shiftNode, toScript } from "./model.ts";
import type { PuzzleNode } from "./types.ts";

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

// Pieces
const piece = (id: string, children?: PuzzleNode[]): PuzzleNode => ({
	id,
	command: children ? "{" : "p",
	addressKind: "all",
	address: "",
	args: [],
	children,
});
const ids = (nodes: PuzzleNode[]): unknown => nodes.map((n) => (n.children ? [n.id, ids(n.children)] : n.id));
const tree = [piece("a"), piece("b"), piece("blk", [piece("c")]), piece("d")];

assert.deepEqual(
	ids(moveNode(tree, "a", { parentId: null, index: 2 })),
	["b", "a", ["blk", ["c"]], "d"],
	"index platí před vyjmutím",
);
assert.deepEqual(ids(moveNode(tree, "d", { parentId: null, index: 0 })), ["d", "a", "b", ["blk", ["c"]]]);
assert.deepEqual(ids(moveNode(tree, "a", { parentId: "blk", index: 0 })), ["b", ["blk", ["a", "c"]], "d"]);
assert.deepEqual(ids(moveNode(tree, "c", { parentId: null, index: 4 })), ["a", "b", ["blk", []], "d", "c"]);
assert.same(moveNode(tree, "blk", { parentId: "blk", index: 0 }), tree, "blok nejde vložit sám do sebe");
assert.deepEqual(ids(shiftNode(tree, "b", 1)), ["a", ["blk", ["c"]], "b", "d"]);
assert.deepEqual(ids(shiftNode(tree, "b", -1)), ["b", "a", ["blk", ["c"]], "d"]);
assert.same(shiftNode(tree, "a", -1), tree, "první dílek už výš nejde");
assert.same(shiftNode(tree, "c", 1), tree, "poslední v bloku už níž nejde");

// Script text
assert.deepEqual(
	toScript([
		{ id: "1", command: "G", addressKind: "line", address: "1!", args: [] },
		{ id: "2", command: "s", addressKind: "all", address: "/x/", args: ["a", "b", "g"] },
		{
			id: "3",
			command: "{",
			addressKind: "pattern",
			address: "/^#/",
			args: [],
			children: [{ id: "4", command: "b", addressKind: "all", address: "", args: ["konec"] }],
		},
		{ id: "5", command: ":", addressKind: "line", address: "1", args: ["konec"] },
	]),
	"1!G\ns/a/b/g\n/^#/{\n  b konec\n}\n:konec",
);

console.log("puzzle model.check: vše v pořádku");
