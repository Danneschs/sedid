import type { PuzzleState } from "./types";

/** Sample puzzle for the catalog: a few pieces, a block with contents, "G" selected. */
export const samplePuzzle: PuzzleState = {
	selectedId: "g",
	nodes: [
		{ id: "g", command: "G", addressKind: "line", address: "1!", args: [] },
		{ id: "h", command: "h", addressKind: "all", address: "", args: [] },
		{
			id: "blk",
			command: "{",
			addressKind: "pattern",
			address: "/^#/",
			args: [],
			children: [
				{ id: "s", command: "s", addressKind: "all", address: "", args: ["a", "b", "g"] },
				{ id: "p", command: "p", addressKind: "all", address: "", args: [] },
			],
		},
		{ id: "d", command: "d", addressKind: "last", address: "$!", args: [] },
	],
};
