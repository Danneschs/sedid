import { useTexts } from "../../shared/lang";
import { StepExplain } from "../../shared/components/StepExplain";
import type { Snapshot, SourceLine } from "../../shared/sed/types";
import { NewlineText } from "../../shared/components/ui/NewlineText";
import { Panel } from "../../shared/components/ui/Panel";
import { Tag } from "../../shared/components/ui/Tag";
import s from "./StepCard.module.css";

/**
 * The current step: where sed is (and, when given, the line the cycle read), what the step did in words (briefly: Program says what a regex command does and
 * replaced) and printed, and pattern and hold space after it.
 */
export function StepCard({
	snapshot,
	readLine,
}: {
	snapshot: Snapshot;
	/** The line the cycle read, shown under the position (the debugger passes it while the files panel is collapsed). */
	readLine?: { text: string; source: SourceLine | null } | null;
}) {
	const t = useTexts();
	const { step, total, cycle, line, pattern, hold, patternChanged, holdChanged, printed } = snapshot;
	return (
		<Panel data-tour="step">
			<p className={s.where}>
				{[t.hero.stepOf(step, total), t.steps.cycle(cycle), t.hero.line(line)].join(" · ")}
			</p>
			{readLine && (
				<p className={s.readLine}>
					{t.hero.readLine(readLine.source && `${readLine.source.file}:${readLine.source.line}`)}{" "}
					<code className={s.output}>
						<NewlineText inline text={t.describe.quote(readLine.text)} />
					</code>
				</p>
			)}
			<StepExplain brief event={snapshot.event} patternChanged={patternChanged} holdChanged={holdChanged} />
			{printed && (
				<p className={s.printed}>
					{/* sed ends every printed line with a newline: only the ones inside show as ↵, or a lone empty line */}
					{t.hero.printed}{" "}
					<code className={s.output}>
						<NewlineText text={printed === "\n" ? printed : printed.replace(/\n$/, "")} />
					</code>
				</p>
			)}
			<div className={s.spaces}>
				<Space label={t.state.pattern} text={pattern} changed={patternChanged} />
				<Space label={t.state.hold} text={hold} changed={holdChanged} />
			</div>
		</Panel>
	);
}

/** Pattern or hold space. A newline shows as ↵ before the line break, an empty space as "prázdný". */
function Space({ label, text, changed }: { label: string; text: string; changed: boolean }) {
	const t = useTexts();
	return (
		<div className={`${s.box} ${changed ? s.changed : ""}`}>
			<h3 className={s.label}>
				{label}
				{changed && <Tag tone="signal">{t.state.changed}</Tag>}
			</h3>
			{text === "" ? (
				<p className={s.empty}>{t.state.empty}</p>
			) : (
				<pre className={s.text}>
					<NewlineText text={text} />
				</pre>
			)}
		</div>
	);
}
