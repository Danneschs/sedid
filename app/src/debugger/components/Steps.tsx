import { useEffect, useRef } from "react";
import { useTexts } from "../../shared/lang";
import { describeText } from "../../shared/describeText";
import type { Step } from "../../shared/sed/types";
import type { CycleRows } from "../types";
import { Panel } from "../../shared/components/ui/Panel";
import { Tag } from "../../shared/components/ui/Tag";
import s from "./Steps.module.css";

type StepsProps = {
	/** Step list rows: a collapsed cycle carries only its size. */
	cycles: CycleRows[];
	/** Number of the current step. */
	current: number;
	/** Numbers of the cycles shown expanded. */
	expanded: number[];
	onJump?: (step: number) => void;
	onToggleCycle?: (cycle: number) => void;
	/** Section of each program entry (ProgramRow.section), for the colour of a command step. */
	sections?: number[];
	/** Only the header shows (see Panel). */
	collapsed?: boolean;
	onToggle?: () => void;
};

/**
 * All steps of the run grouped by sed cycle; a collapsed cycle shows only how many steps it has, an expanded one
 * its window of steps with a line for the steps left out before and after it. When the current step changes,
 * the panel scrolls just enough to show it.
 */
export function Steps({
	cycles,
	current,
	expanded,
	onJump,
	onToggleCycle,
	sections = [],
	collapsed,
	onToggle,
}: StepsProps) {
	const t = useTexts();
	const total = cycles.reduce((n, cycle) => n + cycle.size, 0);
	const list = useRef<HTMLDivElement>(null);

	// Not scrollIntoView: it also scrolls overflow: hidden ancestors and the page. The Panel body is the scroll box.
	useEffect(() => {
		const box = list.current?.parentElement;
		const row = list.current?.querySelector<HTMLElement>('[aria-current="step"]');
		if (!box || !row) return;
		const top = row.getBoundingClientRect().top - box.getBoundingClientRect().top + box.scrollTop;
		if (top < box.scrollTop) box.scrollTop = top;
		else if (top + row.offsetHeight > box.scrollTop + box.clientHeight)
			box.scrollTop = top + row.offsetHeight - box.clientHeight;
	}, [current, collapsed]); // expanding remounts the list scrolled to the top

	return (
		<Panel
			data-tour="steps"
			title={t.zones.steps}
			meta={t.steps.count(total)}
			collapsed={collapsed}
			onToggle={onToggle}
			side="end">
			<div ref={list}>
				{cycles.map((cycle) => {
					const open = expanded.includes(cycle.n);
					return (
						<div key={cycle.n} className={s.cycle}>
							<button
								type="button"
								className={s.head}
								aria-expanded={open}
								onClick={() => onToggleCycle?.(cycle.n)}>
								{open
									? t.steps.cycle(cycle.n)
									: `${t.steps.cycle(cycle.n)} · ${t.steps.count(cycle.size)}`}
								<span className={`${s.arrow} ${open ? s.open : ""}`} aria-hidden="true">
									▸
								</span>
							</button>
							{open && (
								<ol className={s.list}>
									{cycle.hiddenBefore > 0 && (
										<li className={s.more}>{t.steps.hiddenBefore(cycle.hiddenBefore)}</li>
									)}
									{cycle.steps.map((step) => (
										<li key={step.n}>
											<button
												type="button"
												className={`${s.step} ${sec(sections[step.command ?? -1] ?? 0)} ${step.n === current ? s.now : ""} ${isSkipped(step) ? s.skipped : ""}`}
												aria-current={step.n === current ? "step" : undefined}
												title={
													step.event.kind === "command" && step.event.detail
														? describeText(t, step.event.detail, step.event.command ?? "")
														: undefined
												}
												onClick={() => onJump?.(step.n)}>
												<span className={s.n}>{step.n}</span>
												<Label step={step} />
												<span className={s.tags}>
													{step.tags.map((tag) => (
														<Tag key={tag} tone={tag === "pattern" ? "signal" : "neutral"}>
															{t.steps.tags[tag]}
														</Tag>
													))}
												</span>
											</button>
										</li>
									))}
									{cycle.hiddenAfter > 0 && (
										<li className={s.more}>{t.steps.hiddenAfter(cycle.hiddenAfter)}</li>
									)}
								</ol>
							)}
						</div>
					);
				})}
			</div>
		</Panel>
	);
}

const isSkipped = ({ event }: Step) => event.kind === "command" && event.skipped;

/** What the step was: a read line, a command's code, or the end of the cycle. */
function Label({ step: { event } }: { step: Step }) {
	const t = useTexts();
	if (event.kind === "read") return <span>{t.steps.read(event.line)}</span>;
	if (event.kind === "endCycle") return <span>{t.steps.endCycle}</span>;
	return <code>{event.code}</code>;
}

/** Class of a program section's colour; none before the first label or for a step without a command. */
const sec = (section: number) => (section ? s[`sec${((section - 1) % 4) + 1}`] : "");
