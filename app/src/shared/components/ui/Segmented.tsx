import s from "./Segmented.module.css";

type SegmentedProps<V extends string> = {
	/** Accessible name of the group. */
	label: string;
	/** Choices in display order. */
	options: { value: V; label: string }[];
	value: V;
	onChange?: (value: V) => void;
};

/** Pill with a few mutually exclusive choices (e.g. CZ | EN); the chosen one is filled and aria-pressed. */
export function Segmented<V extends string>({ label, options, value, onChange }: SegmentedProps<V>) {
	return (
		<div role="group" aria-label={label} className={s.group}>
			{options.map((o) => (
				<button
					key={o.value}
					type="button"
					aria-pressed={o.value === value}
					className={`${s.option} ${o.value === value ? s.on : ""}`}
					onClick={() => o.value !== value && onChange?.(o.value)}>
					{o.label}
				</button>
			))}
		</div>
	);
}
