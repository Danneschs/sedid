// Icons 24×24, 2 px stroke, color from currentColor.
const paths = {
	close: (
		<>
			<path d="M6 6l12 12" />
			<path d="M18 6 6 18" />
		</>
	),
	link: (
		<>
			<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1" />
			<path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />
		</>
	),
	info: (
		<>
			<circle cx="12" cy="12" r="9" />
			<path d="M12 11v6" />
			<path d="M12 7.5v.01" />
		</>
	),
	restart: (
		<>
			<path d="M6 5v14" />
			<path d="M18 6l-8 6 8 6z" />
		</>
	),
	stepBack: <path d="M15 6l-6 6 6 6" />,
	step: <path d="M9 6l6 6-6 6" />,
	skipCycle: (
		<>
			<path d="M5 6l6 6-6 6" />
			<path d="M13 6l6 6-6 6" />
		</>
	),
	toBreakpoint: (
		<>
			<path d="M3 12h9" />
			<path d="M9 8l4 4-4 4" />
			<circle cx="18.5" cy="12" r="2.5" />
		</>
	),
	play: <path d="M8 5v14l11-7z" />,
	pause: (
		<>
			<path d="M8 5v14" />
			<path d="M16 5v14" />
		</>
	),
	plus: (
		<>
			<path d="M12 5v14" />
			<path d="M5 12h14" />
		</>
	),
	copy: (
		<>
			<rect x="9" y="9" width="11" height="11" rx="2" />
			<path d="M5 15H4.5A1.5 1.5 0 0 1 3 13.5v-9A1.5 1.5 0 0 1 4.5 3h9A1.5 1.5 0 0 1 15 4.5V5" />
		</>
	),
	check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
};

/** Name of an available icon. */
export type IconName = keyof typeof paths;

/** Decorative inline SVG icon (aria-hidden); the label belongs to its button. */
export function Icon({ name, size = 20 }: { name: IconName; size?: number }) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth="2"
			strokeLinecap="round"
			strokeLinejoin="round"
			aria-hidden="true">
			{paths[name]}
		</svg>
	);
}
