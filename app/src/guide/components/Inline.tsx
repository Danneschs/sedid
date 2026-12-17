import { parseInline } from "../inline";
import s from "./Inline.module.css";

/** Guide text with `code` and **bold** marks rendered as <code> and <b>. */
export function Inline({ text }: { text: string }) {
	return (
		<>
			{parseInline(text).map((p, i) =>
				p.kind === "code" ? (
					<code key={i} className={s.code}>
						{p.text}
					</code>
				) : p.kind === "bold" ? (
					<b key={i}>{p.text}</b>
				) : (
					p.text
				),
			)}
		</>
	);
}
