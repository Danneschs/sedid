import { useTexts } from "../lang";
import type { StepEvent } from "../sed/types";
import { commandInfo } from "../commandInfo";
import { describeText } from "../describeText";
import s from "./StepExplain.module.css";

/**
 * What a step did, in words: a read, the end of a cycle, or a command with its code, name and effect (n/N with no next
 * line get their own); a command with a detail (s, y, a regex address) says it with its own arguments, keeping the
 * sentence's line breaks. What changed in the spaces goes on its own line.
 */
export function StepExplain({
	event,
	patternChanged,
	holdChanged,
}: {
	event: StepEvent;
	patternChanged: boolean;
	holdChanged: boolean;
}) {
	const t = useTexts();
	if (event.kind === "read") return <p>{t.hero.read(event.line)}</p>;
	if (event.kind === "endCycle") return <p>{t.hero.endCycle}</p>;
	const info = event.command === null ? null : commandInfo(t, event.command);
	const changed = event.skipped ? "" : t.hero.changed(patternChanged, holdChanged);
	return (
		<p className={s.what}>
			<code className={s.code}>{event.code}</code>
			{info && (
				<span className={s.text}>
					<b>{info[0]}:</b>{" "}
					{event.skipped
						? t.hero.skipped
						: event.noNextLine
							? t.hero.noNextLine[event.noNextLine]
							: event.detail
								? describeText(t, event.detail, event.command ?? "")
								: info[1]}
					{changed && <span className={s.changed}>{changed}</span>}
				</span>
			)}
		</p>
	);
}
