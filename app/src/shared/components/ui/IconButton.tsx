import type { ButtonHTMLAttributes, Ref } from "react";
import { Icon, type IconName } from "./Icon";
import s from "./IconButton.module.css";

/** "Zavřít (Esc)": label with its shortcut, for title. */
const withShortcut = (label: string, shortcut?: string) => (shortcut ? `${label} (${shortcut})` : label);

type IconButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
	ref?: Ref<HTMLButtonElement>;
	icon: IconName;
	label: string;
	/** Keyboard shortcut, shown in title. */
	shortcut?: string;
	/**
	 * ghost = transparent (e.g. close in a modal), round = white circle with a shadow (navbar),
	 * filled = grey circle, primary = accent circle (the main control of a group).
	 */
	variant?: "ghost" | "round" | "filled" | "primary";
	/** md = control height, sm = small × inside a row (tab, chip). */
	size?: "md" | "sm";
};

/** Icon-only button; the label goes to aria-label and title (with the shortcut). */
export function IconButton({
	icon,
	label,
	shortcut,
	variant = "ghost",
	size = "md",
	className,
	...rest
}: IconButtonProps) {
	return (
		<button
			type="button"
			aria-label={label}
			title={withShortcut(label, shortcut)}
			className={`${s.button} ${s[variant]} ${s[size]} ${className ?? ""}`}
			{...rest}>
			<Icon name={icon} size={size === "md" ? 18 : 12} />
		</button>
	);
}
