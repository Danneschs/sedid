import type { ReactNode } from "react";
import s from "./Checkbox.module.css";

/** Checkbox with its label (`children`); onChange gets the new state. */
export function Checkbox({
	checked,
	onChange,
	children,
}: {
	checked: boolean;
	onChange?: (checked: boolean) => void;
	children: ReactNode;
}) {
	return (
		<label className={s.checkbox}>
			<input type="checkbox" checked={checked} onChange={(e) => onChange?.(e.currentTarget.checked)} />
			{children}
		</label>
	);
}
