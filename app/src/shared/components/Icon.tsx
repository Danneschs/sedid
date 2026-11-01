// Icons 24×24, 2 px stroke, color from currentColor.
const paths = {
	run: <path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke="none" />,
	restart: (
		<>
			<path d="M4 12a8 8 0 1 0 2.4-5.7" />
			<path d="M4 4v4.5h4.5" />
		</>
	),
	stepBack: (
		<>
			<path d="M17 5v14L7 12z" />
			<path d="M5 5v14" />
		</>
	),
	step: (
		<>
			<path d="M7 5v14l10-7z" />
			<path d="M19 5v14" />
		</>
	),
	skipCycle: (
		<>
			<path d="M4 6v12l7-6z" />
			<path d="M12 6v12l7-6z" />
			<path d="M20.5 5v14" />
		</>
	),
	toBreakpoint: (
		<>
			<path d="M5 5v14l9-7z" />
			<circle cx="18.5" cy="12" r="2.5" fill="currentColor" />
		</>
	),
	play: <path d="M7 4.5v15l12-7.5z" />,
	pause: (
		<>
			<path d="M8 5v14" />
			<path d="M16 5v14" />
		</>
	),
	chevron: <path d="m6 9 6 6 6-6" />,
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
	save: (
		<>
			<path d="M5 4h11l3 3v13H5z" />
			<path d="M8 4v5h7V4" />
			<path d="M8 20v-6h8v6" />
		</>
	),
	download: (
		<>
			<path d="M12 4v11" />
			<path d="m7 10 5 5 5-5" />
			<path d="M5 20h14" />
		</>
	),
	close: (
		<>
			<path d="M6 6l12 12" />
			<path d="M18 6 6 18" />
		</>
	),
	up: <path d="m6 15 6-6 6 6" />,
	copy: (
		<>
			<rect x="8" y="8" width="12" height="12" rx="2" />
			<path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" />
		</>
	),
	trash: (
		<>
			<path d="M4 7h16" />
			<path d="M10 11v6" />
			<path d="M14 11v6" />
			<path d="M6 7l1 13h10l1-13" />
			<path d="M9 7V4h6v3" />
		</>
	),
	puzzle: <path d="M5 8h3.5a2 2 0 1 1 4 0H16v3.5a2 2 0 1 1 0 4V19H5z" />,
	plus: (
		<>
			<path d="M12 5v14" />
			<path d="M5 12h14" />
		</>
	),
	grip: (
		<>
			<circle cx="9" cy="6" r="1.2" />
			<circle cx="15" cy="6" r="1.2" />
			<circle cx="9" cy="12" r="1.2" />
			<circle cx="15" cy="12" r="1.2" />
			<circle cx="9" cy="18" r="1.2" />
			<circle cx="15" cy="18" r="1.2" />
		</>
	),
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
