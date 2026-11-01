// Contract between the puzzle UI and its state: PuzzleState (what to show) and PuzzleActions (what the user did).
import type { cs } from "../cs";
import type { Command } from "../shared/sed/commands";

/** Kind of address of a puzzle piece. */
export type AddressKind = keyof typeof cs.puzzle.addressKinds;

/** Puzzle piece. The "{" command is a block and has children. */
export type PuzzleNode = {
	id: string;
	command: Command;
	addressKind: AddressKind;
	/** Address as written into the script, e.g. "1!" or "/^#/". Not used when addressKind is 'all'. */
	address: string;
	/** Parameters in the order of cs.argLabels[command]. */
	args: string[];
	children?: PuzzleNode[];
};

/** Puzzle state: piece tree and selected piece. The script text is derived from the tree (toScript). */
export type PuzzleState = { nodes: PuzzleNode[]; selectedId: string | null };

/** Where a piece is dragged from: the palette (new piece) or the canvas (move). */
export type PieceSource = { from: "palette"; command: Command } | { from: "canvas"; id: string };

/** Where a piece lands: into the parent's list (null = canvas, otherwise block id) at position index. */
export type DropTarget = { parentId: string | null; index: number };

/** Everything the user can do in the puzzle. */
export type PuzzleActions = {
	/** Click in the palette: inserts a piece after the selected one, without a selection at the end of the canvas. */
	addPiece: (command: Command) => void;
	/** Drop of a dragged piece. The logic checks that a block can't be inserted into itself. */
	dropPiece: (source: PieceSource, target: DropTarget) => void;
	/** null = clear the selection. */
	selectPiece: (id: string | null) => void;
	setPieceAddress: (id: string, kind: AddressKind, address: string) => void;
	setPieceArg: (id: string, index: number, value: string) => void;
	movePiece: (id: string, direction: -1 | 1) => void;
	duplicatePiece: (id: string) => void;
	removePiece: (id: string) => void;
};

/** Props of every part of the puzzle UI. */
export type PuzzleProps = { state: PuzzleState; actions: PuzzleActions };
