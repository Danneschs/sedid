import { Fragment } from "react";
import { cs } from "../../cs";
import type { Command } from "../../shared/sed/commands";
import type { Snapshot } from "../../shared/sed/types";
import { Panel } from "./Panel";
import { Tag } from "./Tag";
import s from "./StepCard.module.css";

/** The current step: where sed is, what the step did in words, and pattern and hold space after it. */
export function StepCard({ snapshot }: { snapshot: Snapshot }) {
	const { step, total, cycle, line, pattern, hold, patternChanged, holdChanged } = snapshot;
	return (
		<Panel>
			<p className={s.where}>
				{[cs.hero.stepOf(step, total), cs.steps.cycle(cycle), cs.hero.line(line)].join(" · ")}
			</p>
			<Explain snapshot={snapshot} />
			<div className={s.spaces}>
				<Space label={cs.state.pattern} text={pattern} changed={patternChanged} />
				<Space label={cs.state.hold} text={hold} changed={holdChanged} />
			</div>
		</Panel>
	);
}

/** Explanation of the step; for a command its code, name and what it does (or that its address did not match). */
function Explain({ snapshot: { event, patternChanged, holdChanged } }: { snapshot: Snapshot }) {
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
					{event.skipped ? cs.hero.skipped : info[1] + cs.hero.changed(patternChanged, holdChanged)}
				</span>
			)}
		</p>
	);
}

/** Pattern or hold space. A newline shows as ↵ before the line break, an empty space as "prázdný". */
function Space({ label, text, changed }: { label: string; text: string; changed: boolean }) {
	const lines = text.split("\n");
	return (
		<div className={`${s.box} ${changed ? s.changed : ""}`}>
			<h3 className={s.label}>
				{label}
				{changed && <Tag tone="signal">{cs.state.changed}</Tag>}
			</h3>
			{text === "" ? (
				<p className={s.empty}>{cs.state.empty}</p>
			) : (
				<pre className={s.text}>
					{lines.map((part, i) => (
						<Fragment key={i}>
							{part}
							{i < lines.length - 1 && (
								<>
									<span className={s.nl} aria-hidden="true">
										↵
									</span>
									{"\n"}
								</>
							)}
						</Fragment>
					))}
				</pre>
			)}
		</div>
	);
}
