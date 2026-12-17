import s from "./ShortcutList.module.css";

/** Keyboard shortcuts: key on the left, what it does on the right. */
export function ShortcutList({ items }: { items: [key: string, label: string][] }) {
	return (
		<dl className={s.shortcuts}>
			{items.map(([key, label]) => (
				<div key={key} className={s.shortcut}>
					<dt>
						<kbd>{key}</kbd>
					</dt>
					<dd>{label}</dd>
				</div>
			))}
		</dl>
	);
}
