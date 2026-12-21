import { useTexts } from "../../shared/lang";
import { StepExplain } from "../../shared/components/StepExplain";
import type { Snapshot } from "../../shared/sed/types";
import { NewlineText } from "../../shared/components/ui/NewlineText";
import { Panel } from "../../shared/components/ui/Panel";
import { Tag } from "../../shared/components/ui/Tag";
import s from "./StepCard.module.css";

/** The current step: where sed is, what the step did in words and printed, and pattern and hold space after it. */
export function StepCard({ snapshot }: { snapshot: Snapshot }) {
	const t = useTexts();
	const { step, total, cycle, line, pattern, hold, patternChanged, holdChanged, printed, change, upcoming } =
		snapshot;
	const marks: Mark[] = [
		...(change && change.added ? [{ at: change.at, length: change.added.length, kind: "added" as const }] : []),
		...(upcoming ? [{ ...upcoming, kind: "upcoming" as const }] : []),
	];
	return (
		<Panel>
			<p className={s.where}>
				{[t.hero.stepOf(step, total), t.steps.cycle(cycle), t.hero.line(line)].join(" · ")}
			</p>
			<StepExplain event={snapshot.event} patternChanged={patternChanged} holdChanged={holdChanged} />
			{printed && (
				<p className={s.printed}>
					{/* sed ends every printed line with a newline: only the ones inside show as ↵, or a lone empty line */}
					{t.hero.printed}{" "}
					<code className={s.output}>
						<NewlineText text={printed === "\n" ? printed : printed.replace(/\n$/, "")} />
					</code>
				</p>
			)}
			{change && (
				<p className={s.printed}>
					{t.hero.replaced}{" "}
					<code className={s.output}>
						<NewlineText inline text={t.describe.quote(change.removed)} /> →{" "}
						<NewlineText inline text={t.describe.quote(change.added)} />
					</code>
				</p>
			)}
			<div className={s.spaces}>
				<Space label={t.state.pattern} text={pattern} changed={patternChanged} marks={marks} />
				<Space label={t.state.hold} text={hold} changed={holdChanged} />
			</div>
		</Panel>
	);
}

/** A highlighted span of a space: text an s just put there, or text the next s will replace. */
type Mark = { at: number; length: number; kind: "added" | "upcoming" };

/**
 * Pattern or hold space. A newline shows as ↵ before the line break, an empty space as "prázdný"; marks highlight
 * spans, with a legend under the text.
 */
function Space({
	label,
	text,
	changed,
	marks = [],
}: {
	label: string;
	text: string;
	changed: boolean;
	marks?: Mark[];
}) {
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
					{segments(text, marks).map(({ text: part, kinds }, i) =>
						kinds.length ? (
							<mark key={i} className={kinds.map((k) => s[k]).join(" ")}>
								<NewlineText text={part} />
							</mark>
						) : (
							<NewlineText key={i} text={part} />
						),
					)}
				</pre>
			)}
			{marks.length > 0 && (
				<p className={s.legend}>
					{marks.map((m) => (
						<span key={m.kind} className={s[m.kind]}>
							{t.state[m.kind]}
						</span>
					))}
				</p>
			)}
		</div>
	);
}

/** The text cut at every mark's edges; each piece lists the marks covering it (marks may overlap). */
function segments(text: string, marks: Mark[]) {
	const cuts = [...new Set([0, text.length, ...marks.flatMap((m) => [m.at, m.at + m.length])])]
		.filter((c) => c >= 0 && c <= text.length)
		.sort((a, b) => a - b);
	return cuts.slice(0, -1).map((from, i) => ({
		text: text.slice(from, cuts[i + 1]),
		kinds: marks.filter((m) => m.at <= from && from < m.at + m.length).map((m) => m.kind),
	}));
}
