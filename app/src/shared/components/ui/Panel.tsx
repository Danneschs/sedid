import type { ReactNode } from "react";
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
	children: ReactNode;
};

/** Card of the debugger window: optional header (title + meta) and a body that scrolls by itself. */
export function Panel({ title, meta, dark, className, children }: PanelProps) {
	return (
		<section className={`${s.panel} ${dark ? s.dark : ""} ${title ? "" : s.headless} ${className ?? ""}`}>
			{title && (
				<header className={s.head}>
					<h2>{title}</h2>
					{meta && <span className={s.meta}>{meta}</span>}
				</header>
			)}
			<div className={s.body}>{children}</div>
		</section>
	);
}
