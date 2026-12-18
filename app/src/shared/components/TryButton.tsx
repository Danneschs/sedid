import { useTexts } from "../lang";
import { Button } from "./ui/Button";

/** "Vyzkoušet v debuggeru": opens an example in the debugger; the caller's onClick does the opening. */
export function TryButton({
	onClick,
	disabled,
	className,
}: {
	onClick?: () => void;
	disabled?: boolean;
	className?: string;
}) {
	const t = useTexts();
	return (
		<Button variant="soft" size="sm" iconEnd="step" className={className} disabled={disabled} onClick={onClick}>
			{t.tryInDebugger}
		</Button>
	);
}
