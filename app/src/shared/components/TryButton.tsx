import { cs } from "../../cs";
import { Button } from "./ui/Button";

/** "Vyzkoušet v debuggeru": opens an example in the debugger; the caller's onClick does the opening. */
export function TryButton({ onClick, className }: { onClick?: () => void; className?: string }) {
	return (
		<Button variant="soft" size="sm" iconEnd="step" className={className} onClick={onClick}>
			{cs.tryInDebugger}
		</Button>
	);
}
