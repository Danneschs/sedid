import { useState } from "react";
import { Button } from "./Button";

type CopyButtonProps = {
	/** What goes to the clipboard. */
	text: string;
	children: string;
	/** Label after a successful copy, until `text` changes. */
	copiedLabel: string;
	variant?: "primary" | "soft" | "ghost";
	size?: "md" | "sm";
	disabled?: boolean;
	className?: string;
	/** Called after every attempt; false = the browser refused (no clipboard outside a secure context, or denied). */
	onCopy?: (ok: boolean) => void;
};

/** Button that copies `text` to the clipboard and says so on itself (check icon, `copiedLabel`). */
export function CopyButton({ text, children, copiedLabel, onCopy, ...rest }: CopyButtonProps) {
	/** The text last copied: the button shows copiedLabel while it is still the current one. */
	const [copied, setCopied] = useState<string | null>(null);
	const done = copied === text;

	async function copy() {
		try {
			await navigator.clipboard.writeText(text);
			setCopied(text);
			onCopy?.(true);
		} catch {
			setCopied(null);
			onCopy?.(false);
		}
	}

	return (
		<Button {...rest} icon={done ? "check" : "copy"} onClick={copy}>
			{done ? copiedLabel : children}
		</Button>
	);
}
