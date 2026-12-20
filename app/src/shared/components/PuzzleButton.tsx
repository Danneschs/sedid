import { useTexts } from "../lang";
import { Button } from "./ui/Button";

/** "Do skládačky": opens a command in the puzzle as blocks; the caller's onClick does the opening. */
export function PuzzleButton({ onClick, className }: { onClick?: () => void; className?: string }) {
	const t = useTexts();
	return (
		<Button variant="soft" size="sm" iconEnd="step" className={className} onClick={onClick}>
			{t.toPuzzle}
		</Button>
	);
}
