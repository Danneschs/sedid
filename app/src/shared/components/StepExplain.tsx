import { cs } from "../../cs";
import type { Command } from "../sed/commands";
import type { StepEvent } from "../sed/types";
import s from "./StepExplain.module.css";

/** What a step did, in words: a read, the end of a cycle, or a command with its code, name and effect (n/N with no next line get their own). */
export function StepExplain({
	event,
	patternChanged,
	holdChanged,
}: {
	event: StepEvent;
	patternChanged: boolean;
	holdChanged: boolean;
}) {
	if (event.kind === "read") return <p>{cs.hero.read(event.line)}</p>;
	if (event.kind === "endCycle") return <p>{cs.hero.endCycle}</p>;
	const info =
		event.command === null
			? null
			: ((cs.debugCommands as Partial<Record<string, [string, string]>>)[event.command] ??
				cs.commands[event.command as Command]);
	return (
		<p className={s.what}>
			<code className={s.code}>{event.code}</code>
			{info && (
				<span>
					<b>{info[0]}:</b>{" "}
					{event.skipped
						? cs.hero.skipped
						: (event.noNextLine ? cs.hero.noNextLine[event.noNextLine] : info[1]) +
							cs.hero.changed(patternChanged, holdChanged)}
				</span>
			)}
		</p>
	);
}
