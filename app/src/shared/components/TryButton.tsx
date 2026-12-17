import { cs } from "../../cs";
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
	return (
		<Button variant="soft" size="sm" iconEnd="step" className={className} disabled={disabled} onClick={onClick}>
			{cs.tryInDebugger}
		</Button>
	);
}
