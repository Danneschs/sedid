import type { PuzzleActions, PuzzleState } from "./types";

/** Empty canvas, nothing selected. */
export const emptyPuzzle: PuzzleState = { nodes: [], selectedId: null };

const noop = () => {};

/** Actions that do nothing (catalog). */
export const noopPuzzleActions: PuzzleActions = {
	addPiece: noop,
	dropPiece: noop,
	selectPiece: noop,
	setPieceAddress: noop,
	setPieceArg: noop,
	movePiece: noop,
	duplicatePiece: noop,
	removePiece: noop,
};
