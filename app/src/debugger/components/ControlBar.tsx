import type { CSSProperties } from "react";
import { useTexts } from "../../shared/lang";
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

/** Speed slider range, in steps per second. */
const SPEED = { min: 1, max: 20 };

// shortcut: with more cycles the pieces get thinner than the gaps between them, so the track is one piece; show only some marks if long runs need them
const MAX_MARKS = 30;

/** The step slider's native range runs over 0…SCALE, so the thumb can stop at uneven positions. */
const SCALE = 1000;
/** Gap between two cycle pieces in SCALE units (about 2px); all gaps together take at most 30 % of the track. */
const GAP = 12;

/** Keys that move the step slider by steps: its native scale units are not steps. */
const KEY_STEPS: Record<string, number> = {
	ArrowRight: 1,
	ArrowUp: 1,
	ArrowLeft: -1,
	ArrowDown: -1,
	PageUp: 10,
	PageDown: -10,
};

type Piece = { left: number; right: number; fill: number; now: boolean };

/**
 * Where every step lies on the slider (0…SCALE) and the track cut into one piece per cycle. Steps of a cycle are
 * evenly spaced and its piece runs from the first to the last of them, so there the thumb sits exactly on the
 * piece's end; between cycles there is only a small gap. left/right = percent from the track's ends, fill = how much
 * of the piece lies before the thumb, now = the thumb is on it.
 */
function layout(position: ControlBarProps["position"]): { at: number[]; pieces: Piece[] } {
	if (!position || position.total < 2) return { at: [0], pieces: [{ left: 0, right: 0, fill: 0, now: false }] };
	const { step, total, cycles } = position;
	const parts = cycles.length && cycles.length <= MAX_MARKS ? cycles : [total];
	const gaps = parts.length - 1;
	const inner = total - parts.length; // spaces between two steps of the same cycle
	// only one-step cycles: the gaps are all there is
	const gap = inner ? Math.min(GAP, (SCALE * 0.3) / Math.max(gaps, 1)) : SCALE / gaps;
	const unit = inner ? (SCALE - gaps * gap) / inner : 0;
	const at: number[] = [];
	const thumb = step - 1;
	let x = 0;
	const pieces = parts.map((steps) => {
		const first = at.length;
		for (let k = 0; k < steps; k++) at.push(x + k * unit);
		const last = at.length - 1;
		x = at[last] + gap;
		return {
			left: (at[first] / SCALE) * 100,
			right: 100 - (at[last] / SCALE) * 100,
			fill: steps > 1 ? Math.min(Math.max((thumb - first) / (steps - 1), 0), 1) : Number(thumb >= first),
			now: gaps > 0 && thumb >= first && thumb <= last,
		};
	});
	return { at, pieces };
}

/** Index of the step whose slider position is closest to x. */
const nearest = (at: number[], x: number) =>
	at.reduce((best, a, i) => (Math.abs(a - x) < Math.abs(at[best] - x) ? i : best), 0);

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
	const t = useTexts();
	const tb = t.toolbar;
	const atStart = !position || position.step <= 1;
	const atEnd = !position || position.step >= position.total;
	const { at, pieces } = layout(position);
	const marks = !!position && position.cycles.length > 1 && position.cycles.length <= MAX_MARKS;
	const cycle = position?.cycles.length
		? t.hero.cycleOf(cycleOf(position.step, position.cycles), position.cycles.length)
		: null;

	return (
		<div role="toolbar" aria-label={tb.stepping} className={s.bar} data-tour="controls">
			<Button variant="primary" icon="play" shortcut={tb.runKey} disabled={busy} aria-busy={busy} onClick={onRun}>
				{busy ? tb.running : tb.run}
			</Button>
			<span className={s.sep} aria-hidden="true" />
			<div className={s.group}>
				<IconButton icon="restart" label={tb.restart} disabled={atStart} onClick={onRestart} />
				<IconButton
					icon="stepBack"
					label={tb.stepBack}
					shortcut={tb.stepBackKey}
					disabled={atStart}
					onClick={onStepBack}
				/>
				<IconButton icon="step" label={tb.step} shortcut={tb.stepKey} disabled={atEnd} onClick={onStep} />
				<IconButton icon="skipCycle" label={tb.skipCycle} disabled={atEnd} onClick={onSkipCycle} />
				<IconButton
					icon="toBreakpoint"
					label={tb.toBreakpoint}
					shortcut={tb.toBreakpointKey}
					disabled={atEnd}
					onClick={onToBreakpoint}
				/>
			</div>
			<span className={s.sep} aria-hidden="true" />
			<div className={s.group}>
				<IconButton
					icon={playing ? "pause" : "play"}
					label={playing ? tb.pause : tb.play}
					disabled={!position}
					onClick={onTogglePlay}
				/>
				<input
					type="range"
					className={s.speed}
					aria-label={tb.speed}
					aria-valuetext={tb.speedValue(speed)}
					title={tb.speedValue(speed)}
					min={SPEED.min}
					max={SPEED.max}
					value={speed}
					style={{ "--fill": (speed - SPEED.min) / (SPEED.max - SPEED.min) } as CSSProperties}
					disabled={!position}
					onChange={(e) => onSpeed?.(Number(e.target.value))}
				/>
			</div>
			<div className={s.progress} data-tour="timeline">
				{/* The native range sits on top (keyboard, screen readers); the pieces under it are only drawn */}
				<div className={s.track}>
					<div className={s.pieces} aria-hidden="true">
						{pieces.map((piece, i) => (
							<span
								key={i}
								className={`${s.piece} ${piece.now ? s.now : ""}`}
								style={
									{
										left: `${piece.left}%`,
										right: `${piece.right}%`,
										"--fill": `${piece.fill * 100}%`,
									} as CSSProperties
								}
							/>
						))}
					</div>
					<input
						type="range"
						className={s.slider}
						aria-label={t.hero.progress}
						aria-valuetext={
							position
								? [t.hero.stepOf(position.step, position.total), cycle].filter(Boolean).join(", ")
								: undefined
						}
						title={marks ? tb.cyclesHint : undefined}
						min={0}
						max={SCALE}
						step="any"
						value={position ? at[position.step - 1] : 0}
						disabled={!position}
						onChange={(e) => onJump?.(nearest(at, Number(e.target.value)) + 1)}
						onKeyDown={(e) => {
							if (!position) return;
							const move = KEY_STEPS[e.key];
							const to =
								e.key === "Home"
									? 1
									: e.key === "End"
										? position.total
										: move
											? position.step + move
											: null;
							if (to === null) return;
							e.preventDefault();
							onJump?.(Math.min(Math.max(to, 1), position.total));
						}}
					/>
				</div>
				{position && (
					<span className={s.count}>
						{[t.hero.stepOf(position.step, position.total), cycle].filter(Boolean).join(" · ")}
					</span>
				)}
			</div>
		</div>
	);
}
