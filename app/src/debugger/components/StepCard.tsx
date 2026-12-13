import { Fragment } from "react";
import { cs } from "../../cs";
import { StepExplain } from "../../shared/components/StepExplain";
import type { Snapshot } from "../../shared/sed/types";
import { Panel } from "../../shared/components/ui/Panel";
import { Tag } from "../../shared/components/ui/Tag";
import s from "./StepCard.module.css";

/** The current step: where sed is, what the step did in words, and pattern and hold space after it. */
export function StepCard({ snapshot }: { snapshot: Snapshot }) {
	const { step, total, cycle, line, pattern, hold, patternChanged, holdChanged } = snapshot;
	return (
		<Panel>
			<p className={s.where}>
				{[cs.hero.stepOf(step, total), cs.steps.cycle(cycle), cs.hero.line(line)].join(" · ")}
			</p>
			<StepExplain event={snapshot.event} patternChanged={patternChanged} holdChanged={holdChanged} />
			<div className={s.spaces}>
				<Space label={cs.state.pattern} text={pattern} changed={patternChanged} />
				<Space label={cs.state.hold} text={hold} changed={holdChanged} />
			</div>
		</Panel>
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
