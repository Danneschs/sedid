import type { ReactNode } from "react";
import { useTexts } from "../../lang";
import { IconButton } from "./IconButton";
import s from "./Panel.module.css";

type PanelProps = {
	/** Heading; without it the panel has no header. */
	title?: string;
	/** Small secondary text on the right of the header. */
	meta?: ReactNode;
	/** Terminal look (--term-* tokens). */
	dark?: boolean;
	/** Extra class of the panel; it may set --pad, the padding of the body. */
	className?: string;
	/** Only the header shows; squeezed to a narrow column it turns into a vertical strip. */
	collapsed?: boolean;
	/** Adds a collapse toggle to the header. */
	onToggle?: () => void;
	/** The edge the panel collapses towards; the toggle's arrow points there while open, back while collapsed. */
	side?: "start" | "end";
	/** Marks the panel for the app tour (tour/stops.ts). */
	"data-tour"?: string;
	children: ReactNode;
};

/** Card of the debugger window: optional header (title + meta, optional collapse toggle) and a body that scrolls by itself. */
export function Panel({
	title,
	meta,
	dark,
	className,
	collapsed,
	onToggle,
	side = "start",
	children,
	"data-tour": tour,
}: PanelProps) {
	const t = useTexts();
	return (
		<section
			data-tour={tour}
			className={`${s.panel} ${dark ? s.dark : ""} ${title ? "" : s.headless} ${collapsed ? s.collapsed : ""} ${className ?? ""}`}>
			{title && (
				<header className={s.head}>
					<h2>{title}</h2>
					{meta && <span className={s.meta}>{meta}</span>}
					{onToggle && (
						<IconButton
							icon="chevron"
							size="sm"
							label={(collapsed ? t.panel.expand : t.panel.collapse)(title)}
							aria-expanded={!collapsed}
							className={`${s.toggle} ${s[side]}`}
							onClick={onToggle}
						/>
					)}
				</header>
			)}
			{!collapsed && <div className={s.body}>{children}</div>}
		</section>
	);
}
