import { cs } from "../cs";
import { Sheet, SheetCard } from "../shared/components/ui/Sheet";

/** Skládačka section: a modal over the current page, opened from the navbar. Placeholder for now. */
export default function PuzzleModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	return (
		<Sheet open={open} label={cs.puzzle.title} size="small" onClose={onClose}>
			<SheetCard title={cs.puzzle.title} closeLabel={cs.puzzle.close} onClose={onClose}>
				<p>{cs.placeholder}</p>
			</SheetCard>
		</Sheet>
	);
}
