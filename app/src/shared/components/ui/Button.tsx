import type { ButtonHTMLAttributes, Ref } from "react";
import { Icon, type IconName } from "./Icon";
import s from "./Button.module.css";

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
	ref?: Ref<HTMLButtonElement>;
	children: string;
	/** primary = filled accent (the main action), soft = pale accent, ghost = transparent until hovered. */
	variant?: "primary" | "soft" | "ghost";
	/** md = control height (bars), sm = smaller text for rows and cards. */
	size?: "md" | "sm";
	/** Icon before the text. */
	icon?: IconName;
	/** Icon after the text, e.g. a chevron pointing onward. */
	iconEnd?: IconName;
	/** Keyboard shortcut: a dim hint after the text and part of the default title. */
	shortcut?: string;
};

/** Pill button with text and optional icons. A busy button (aria-busy) shows a progress cursor. */
export function Button({
	children,
	variant = "ghost",
	size = "md",
	icon,
	iconEnd,
	shortcut,
	className,
	...rest
}: ButtonProps) {
	const iconSize = size === "md" ? 16 : 14;
	return (
		<button
			type="button"
			title={shortcut ? `${children} (${shortcut})` : undefined}
			className={`${s.button} ${s[variant]} ${s[size]} ${icon ? s.lead : ""} ${iconEnd ? s.trail : ""} ${className ?? ""}`}
			{...rest}>
			{icon && <Icon name={icon} size={iconSize} />}
			{children}
			{shortcut && <small className={s.key}>{shortcut}</small>}
			{iconEnd && <Icon name={iconEnd} size={iconSize} />}
		</button>
	);
}
