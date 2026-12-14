import type { CSSProperties } from "react";
import { cs } from "../../cs";
import { Button } from "../../shared/components/ui/Button";
import { IconButton } from "../../shared/components/ui/IconButton";
import s from "./ControlBar.module.css";

type ControlBarProps = {
	/** Current step, step count and how many steps each cycle has; null = nothing has run yet (stepping disabled). */
	position: { step: number; total: number; cycles: number[] } | null;
	playing: boolean;
	/** Steps per second. */
	speed: number;
	/** A run is in progress: the run button is disabled and says so. */
	busy?: boolean;
	onRun?: () => void;
	onRestart?: () => void;
	onStepBack?: () => void;
	onStep?: () => void;
	onSkipCycle?: () => void;
	onToBreakpoint?: () => void;
	onTogglePlay?: () => void;
	onSpeed?: (speed: number) => void;
	onJump?: (step: number) => void;
};

const t = cs.toolbar;

/** Speed slider range, in steps per second. */
const SPEED = { min: 1, max: 20 };

// shortcut: with more cycles the pieces get thinner than the gaps between them, so the track is one piece; show only some marks if long runs need them
const MAX_MARKS = 30;

type Piece = { left: string; right: string; fill: number; now: boolean };

/**
 * The slider track cut into one piece per cycle. A piece runs from the thumb position of the cycle's first step to
 * that of its last, so on those steps the thumb sits exactly on the piece's end; the gap between pieces is the one
 * step between cycles, at least 2px. fill = how much of the piece lies before the thumb, now = the thumb is on it.
 */
function pieces(position: ControlBarProps["position"]): Piece[] {
	if (!position || position.total < 2) return [{ left: "0%", right: "0%", fill: 0, now: false }];
	const { step, total, cycles } = position;
	const parts = cycles.length && cycles.length <= MAX_MARKS ? cycles : [total];
	/** Percent of the track at step index n (0 = first step). */
	const at = (n: number) => (n / (total - 1)) * 100;
	const thumb = step - 1;
	let first = 0;
	return parts.map((steps, i) => {
		const last = first + steps - 1;
		const piece = {
			// when one step is narrower than 2px, the gap after the previous piece would vanish
			left: i === 0 ? "0%" : `max(${at(first)}%, calc(${at(first - 1)}% + 2px))`,
			right: `${100 - at(last)}%`,
			fill: steps > 1 ? Math.min(Math.max((thumb - first) / (steps - 1), 0), 1) : Number(thumb >= first),
			now: parts.length > 1 && thumb >= first && thumb <= last,
		};
		first = last + 1;
		return piece;
	});
}

/** Number of the cycle the step belongs to, counted from 1. */
function cycleOf(step: number, cycles: number[]) {
	let end = 0;
	return cycles.findIndex((steps) => (end += steps) >= step) + 1;
}

/**
 * Second bar under the navbar: run, stepping, playback and a slider over all steps.
 * Buttons that cannot do anything at the current step are disabled, and so is the run button while a run is in progress.
 */
export function ControlBar({
	position,
	playing,
	speed,
	busy = false,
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
	const marks = !!position && position.cycles.length > 1 && position.cycles.length <= MAX_MARKS;
	const cycle = position?.cycles.length
		? cs.hero.cycleOf(cycleOf(position.step, position.cycles), position.cycles.length)
		: null;

	return (
		<div role="toolbar" aria-label={t.stepping} className={s.bar}>
			<Button variant="primary" icon="play" shortcut={t.runKey} disabled={busy} aria-busy={busy} onClick={onRun}>
				{busy ? t.running : t.run}
			</Button>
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
				<input
					type="range"
					className={s.speed}
					aria-label={t.speed}
					aria-valuetext={t.speedValue(speed)}
					title={t.speedValue(speed)}
					min={SPEED.min}
					max={SPEED.max}
					value={speed}
					style={{ "--fill": (speed - SPEED.min) / (SPEED.max - SPEED.min) } as CSSProperties}
					disabled={!position}
					onChange={(e) => onSpeed?.(Number(e.target.value))}
				/>
			</div>
			<div className={s.progress}>
				{/* The native range sits on top (keyboard, screen readers); the pieces under it are only drawn */}
				<div className={s.track}>
					<div className={s.pieces} aria-hidden="true">
						{pieces(position).map((piece, i) => (
							<span
								key={i}
								className={`${s.piece} ${piece.now ? s.now : ""}`}
								style={
									{
										left: piece.left,
										right: piece.right,
										"--fill": `${piece.fill * 100}%`,
									} as CSSProperties
								}
							/>
						))}
					</div>
					<input
						type="range"
						className={s.slider}
						aria-label={cs.hero.progress}
						aria-valuetext={
							position
								? [cs.hero.stepOf(position.step, position.total), cycle].filter(Boolean).join(", ")
								: undefined
						}
						title={marks ? t.cyclesHint : undefined}
						min={1}
						max={position?.total ?? 1}
						value={position?.step ?? 1}
						disabled={!position}
						onChange={(e) => onJump?.(Number(e.target.value))}
					/>
				</div>
				{position && (
					<span className={s.count}>
						{[cs.hero.stepOf(position.step, position.total), cycle].filter(Boolean).join(" · ")}
					</span>
				)}
			</div>
		</div>
	);
}
