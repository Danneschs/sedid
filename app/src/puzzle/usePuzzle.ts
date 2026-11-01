import { useMemo, useState } from "react";
import { emptyPuzzle } from "./initial";
import { cloneNode, insertNode, locate, moveNode, removeNode, shiftNode, updateNode } from "./model";
import type { PuzzleActions, PuzzleNode, PuzzleState } from "./types";

const newId = () => crypto.randomUUID();

/** New piece of a command with no address and no parameters; "{" gets an empty block. */
const newPiece = (command: PuzzleNode["command"]): PuzzleNode => ({
	id: newId(),
	command,
	addressKind: "all",
	address: "",
	args: [],
	children: command === "{" ? [] : undefined,
});

/** Puzzle state: piece tree and selection, with all actions working. */
export function usePuzzle(): { state: PuzzleState; actions: PuzzleActions } {
	const [state, setState] = useState<PuzzleState>(emptyPuzzle);

	const actions = useMemo<PuzzleActions>(() => {
		const set = setState;
		/** New pieces; the selection is kept unless a new one is given. */
		const withPieces = (s: PuzzleState, nodes: PuzzleNode[], selectedId = s.selectedId): PuzzleState => ({
			nodes,
			selectedId,
		});

		return {
			selectPiece: (id) => set((s) => ({ ...s, selectedId: id })),
			addPiece: (command) =>
				set((s) => {
					const node = newPiece(command);
					const at = locate(s.nodes, s.selectedId);
					const target = at
						? { parentId: at.parentId, index: at.index + 1 }
						: { parentId: null, index: s.nodes.length };
					return withPieces(s, insertNode(s.nodes, target, node), node.id);
				}),
			dropPiece: (source, target) =>
				set((s) => {
					if (source.from === "canvas") return withPieces(s, moveNode(s.nodes, source.id, target), source.id);
					const node = newPiece(source.command);
					return withPieces(s, insertNode(s.nodes, target, node), node.id);
				}),
			setPieceAddress: (id, addressKind, address) =>
				set((s) =>
					withPieces(
						s,
						updateNode(s.nodes, id, (n) => ({
							...n,
							addressKind,
							// The address is kept consistent with the kind: "All" has none, "Last" is $
							address: addressKind === "all" ? "" : addressKind === "last" && !address ? "$" : address,
						})),
					),
				),
			setPieceArg: (id, index, value) =>
				set((s) =>
					withPieces(
						s,
						updateNode(s.nodes, id, (n) => ({
							...n,
							args: Array.from({ length: Math.max(n.args.length, index + 1) }, (_, i) =>
								i === index ? value : (n.args[i] ?? ""),
							),
						})),
					),
				),
			movePiece: (id, direction) => set((s) => withPieces(s, shiftNode(s.nodes, id, direction))),
			duplicatePiece: (id) =>
				set((s) => {
					const at = locate(s.nodes, id);
					if (!at) return s;
					const copy = cloneNode(at.node, newId);
					return withPieces(
						s,
						insertNode(s.nodes, { parentId: at.parentId, index: at.index + 1 }, copy),
						copy.id,
					);
				}),
			removePiece: (id) =>
				set((s) => {
					const keepSelection = s.selectedId !== id && locate(removeNode(s.nodes, id), s.selectedId);
					return withPieces(s, removeNode(s.nodes, id), keepSelection ? s.selectedId : null);
				}),
		};
	}, []);

	return { state, actions };
}
