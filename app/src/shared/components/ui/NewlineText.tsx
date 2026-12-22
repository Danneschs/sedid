import { Fragment } from "react";
import s from "./NewlineText.module.css";

/**
 * Text with every newline drawn as a dim ↵ before the real line break; meant for pre-wrapped text. inline keeps the ↵
 * without the break, for text that must stay on one line.
 */
export function NewlineText({ text, inline = false }: { text: string; inline?: boolean }) {
	return (
		<>
			{text.split("\n").map((part, i) => (
				<Fragment key={i}>
					{i > 0 && (
						<>
							<span className={s.nl} aria-hidden="true">
								↵
							</span>
							{!inline && "\n"}
						</>
					)}
					{part}
				</Fragment>
			))}
		</>
	);
}
