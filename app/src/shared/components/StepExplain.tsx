import { useTexts } from "../lang";
import type { StepEvent } from "../sed/types";
import { commandInfo } from "../commandInfo";
import { describeText } from "../describeText";
import s from "./StepExplain.module.css";

/**
 * What a step did, in words: a read, the end of a cycle, or a command with its code, name and effect (n/N with no next
 * line get their own); a command with a detail (s, y, a regex address) says it with its own arguments.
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
	return (
		<p className={s.what}>
			<code className={s.code}>{event.code}</code>
			{info && (
				<span>
					<b>{info[0]}:</b>{" "}
					{event.skipped
						? t.hero.skipped
						: (event.noNextLine
								? t.hero.noNextLine[event.noNextLine]
								: event.detail
									? describeText(t, event.detail, event.command ?? "")
									: info[1]) + t.hero.changed(patternChanged, holdChanged)}
				</span>
			)}
		</p>
	);
}
