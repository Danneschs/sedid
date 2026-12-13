import type { ButtonHTMLAttributes } from "react";
import { Icon, type IconName } from "./Icon";
import s from "./IconButton.module.css";

/** "Zavřít (Esc)": label with its shortcut, for title. */
const withShortcut = (label: string, shortcut?: string) => (shortcut ? `${label} (${shortcut})` : label);

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
	icon: IconName;
	label: string;
	/** Keyboard shortcut, shown in title. */
	shortcut?: string;
	/** ghost = transparent (e.g. close in a modal), round = white circle with a shadow (navbar). */
	variant?: "ghost" | "round";
};

/** Icon-only button; the label goes to aria-label and title (with the shortcut). */
export function IconButton({ icon, label, shortcut, variant = "ghost", className, ...rest }: IconButtonProps) {
	return (
		<button
			type="button"
			aria-label={label}
			title={withShortcut(label, shortcut)}
			className={`${s.button} ${s[variant]} ${className ?? ""}`}
			{...rest}>
			<Icon name={icon} size={18} />
		</button>
	);
}
