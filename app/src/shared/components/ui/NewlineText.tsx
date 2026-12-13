import { Fragment } from "react";
import s from "./NewlineText.module.css";

/** Text with every newline drawn as a dim ↵ before the real line break; meant for pre-wrapped text. */
export function NewlineText({ text }: { text: string }) {
	return (
		<>
			{text.split("\n").map((part, i) => (
				<Fragment key={i}>
					{i > 0 && (
						<>
							<span className={s.nl} aria-hidden="true">
								↵
							</span>
							{"\n"}
						</>
					)}
					{part}
				</Fragment>
			))}
		</>
	);
}
