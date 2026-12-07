import { cs } from "../../cs";
import type { Cycle, Step } from "../../shared/sed/types";
import { Panel } from "./Panel";
import { Tag } from "./Tag";
import s from "./Steps.module.css";

type StepsProps = {
	cycles: Cycle[];
	/** Number of the current step. */
	current: number;
	/** Numbers of the cycles shown expanded. */
	expanded: number[];
	onJump?: (step: number) => void;
	onToggleCycle?: (cycle: number) => void;
};

/** All steps of the run grouped by sed cycle; a collapsed cycle shows only how many steps it has. */
export function Steps({ cycles, current, expanded, onJump, onToggleCycle }: StepsProps) {
	const total = cycles.reduce((n, cycle) => n + cycle.steps.length, 0);
	return (
		<Panel title={cs.zones.steps} meta={cs.steps.count(total)}>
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
								? cs.steps.cycle(cycle.n)
								: `${cs.steps.cycle(cycle.n)} · ${cs.steps.count(cycle.steps.length)}`}
							<span className={`${s.arrow} ${open ? s.open : ""}`} aria-hidden="true">
								▸
							</span>
						</button>
						{open && (
							<ol className={s.list}>
								{cycle.steps.map((step) => (
									<li key={step.n}>
										<button
											type="button"
											className={`${s.step} ${step.n === current ? s.now : ""} ${isSkipped(step) ? s.skipped : ""}`}
											aria-current={step.n === current ? "step" : undefined}
											onClick={() => onJump?.(step.n)}>
											<span className={s.n}>{step.n}</span>
											<Label step={step} />
											<span className={s.tags}>
												{step.tags.map((tag) => (
													<Tag key={tag} tone={tag === "pattern" ? "signal" : "neutral"}>
														{cs.steps.tags[tag]}
													</Tag>
												))}
											</span>
										</button>
									</li>
								))}
							</ol>
						)}
					</div>
				);
			})}
		</Panel>
	);
}

const isSkipped = ({ event }: Step) => event.kind === "command" && event.skipped;

/** What the step was: a read line, a command's code, or the end of the cycle. */
function Label({ step: { event } }: { step: Step }) {
	if (event.kind === "read") return <span>{cs.steps.read(event.line)}</span>;
	if (event.kind === "endCycle") return <span>{cs.steps.endCycle}</span>;
	return <code>{event.code}</code>;
}
