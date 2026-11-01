import { Fragment, type ReactNode } from "react";
import s from "./Visible.module.css";

const invisible: Record<string, string> = { " ": "·", "\t": "⇥", "\r": "␍", "\0": "␀" };

/** Text with invisible characters made visible: ↵ newline, · space, ⇥ tab, ␍ CR, ␀ NUL. */
export function Visible({ text }: { text: string }) {
	const out: ReactNode[] = [];
	[...text].forEach((ch, i) => {
		if (ch === "\n")
			out.push(
				<Fragment key={i}>
					<span className={s.inv}>↵</span>
					{"\n"}
				</Fragment>,
			);
		else if (invisible[ch])
			out.push(
				<span key={i} className={s.inv}>
					{invisible[ch]}
				</span>,
			);
		else out.push(ch);
	});
	return <>{out}</>;
}
