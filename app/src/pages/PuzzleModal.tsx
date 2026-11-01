import { cs } from "../cs";
import { PuzzleView } from "../puzzle/PuzzleView";
import { usePuzzle } from "../puzzle/usePuzzle";
import { Sheet } from "../shared/components/Sheet";

/**
 * Skládačka section: the puzzle in a modal over the current page, opened from the navbar.
 * The puzzle state lives here, outside the Sheet, so the pieces survive closing the modal.
 */
export default function PuzzleModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	const { state, actions } = usePuzzle();
	return (
		<Sheet open={open} label={cs.puzzle.title} onClose={onClose}>
			<PuzzleView state={state} actions={actions} onClose={onClose} />
		</Sheet>
	);
}
