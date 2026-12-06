import { cs } from "../../cs";
import { IconButton } from "../../shared/components/Controls";
import { Icon } from "../../shared/components/Icon";
import type { Speed } from "../types";
import s from "./ControlBar.module.css";

type ControlBarProps = {
	/** Current step and step count; null = nothing has run yet (stepping disabled). */
	position: { step: number; total: number } | null;
	playing: boolean;
	speed: Speed;
	onRun?: () => void;
	onRestart?: () => void;
	onStepBack?: () => void;
	onStep?: () => void;
	onSkipCycle?: () => void;
	onToBreakpoint?: () => void;
	onTogglePlay?: () => void;
	onSpeed?: (speed: Speed) => void;
	onJump?: (step: number) => void;
};

const t = cs.toolbar;
const speeds = Object.keys(cs.speeds) as Speed[];

/**
 * Second bar under the navbar: run, stepping, playback and a slider over all steps.
 * Buttons that cannot do anything at the current step are disabled.
 */
export function ControlBar({
	position,
	playing,
	speed,
	onRun,
	onRestart,
	onStepBack,
	onStep,
	onSkipCycle,
	onToBreakpoint,
	onTogglePlay,
	onSpeed,
	onJump,
}: ControlBarProps) {
	const atStart = !position || position.step <= 1;
	const atEnd = !position || position.step >= position.total;

	return (
		<div role="toolbar" aria-label={t.stepping} className={s.bar}>
			<button type="button" className={s.run} title={`${t.run} (${t.runKey})`} onClick={onRun}>
				<Icon name="play" size={16} />
				{t.run}
				<small className={s.key}>{t.runKey}</small>
			</button>
			<span className={s.sep} aria-hidden="true" />
			<div className={s.group}>
				<IconButton icon="restart" label={t.restart} disabled={atStart} onClick={onRestart} />
				<IconButton
					icon="stepBack"
					label={t.stepBack}
					shortcut={t.stepBackKey}
					disabled={atStart}
					onClick={onStepBack}
				/>
				<IconButton icon="step" label={t.step} shortcut={t.stepKey} disabled={atEnd} onClick={onStep} />
				<IconButton icon="skipCycle" label={t.skipCycle} disabled={atEnd} onClick={onSkipCycle} />
				<IconButton
					icon="toBreakpoint"
					label={t.toBreakpoint}
					shortcut={t.toBreakpointKey}
					disabled={atEnd}
					onClick={onToBreakpoint}
				/>
			</div>
			<span className={s.sep} aria-hidden="true" />
			<div className={s.group}>
				<IconButton
					icon={playing ? "pause" : "play"}
					label={playing ? t.pause : t.play}
					disabled={!position}
					onClick={onTogglePlay}
				/>
				<select
					className={s.speed}
					aria-label={t.speed}
					value={speed}
					disabled={!position}
					onChange={(e) => onSpeed?.(e.target.value as Speed)}>
					{speeds.map((key) => (
						<option key={key} value={key}>
							{cs.speeds[key]}
						</option>
					))}
				</select>
			</div>
			<div className={s.progress}>
				<input
					type="range"
					className={s.slider}
					aria-label={cs.hero.progress}
					min={1}
					max={position?.total ?? 1}
					value={position?.step ?? 1}
					disabled={!position}
					onChange={(e) => onJump?.(Number(e.target.value))}
				/>
				{position && <span className={s.count}>{cs.hero.stepOf(position.step, position.total)}</span>}
			</div>
		</div>
	);
}
