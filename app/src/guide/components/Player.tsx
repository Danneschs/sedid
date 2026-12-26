import { Fragment, useLayoutEffect, useRef, type Ref } from "react";
import { useTexts } from "../../shared/lang";
import { StepExplain } from "../../shared/components/StepExplain";
import { PuzzleButton } from "../../shared/components/PuzzleButton";
import { TryButton } from "../../shared/components/TryButton";
import { Icon } from "../../shared/components/ui/Icon";
import { IconButton } from "../../shared/components/ui/IconButton";
import { NewlineText } from "../../shared/components/ui/NewlineText";
import type { PlayerData, Segment } from "../frames";
import s from "./Player.module.css";

/** Duration of one flight of text between columns, in ms. */
export const FLY_MS = 500;

type PlayerProps = {
	/** The command line as typed, e.g. sed 's/kočka/pes/' vstup.txt. */
	command: string;
	/** Lines of the example file. */
	input: string[];
	/** null while sed runs or when it failed: frame 0 is drawn from command and input and the buttons are disabled. */
	data: PlayerData | null;
	failed: boolean;
	/** Index into data.frames. */
	frame: number;
	playing: boolean;
	onFirst?: () => void;
	onPrev?: () => void;
	onToggle?: () => void;
	onNext?: () => void;
	onTry?: () => void;
	/** Opens the example in the puzzle as blocks. */
	onPuzzle?: () => void;
};

/** [from, to, text, reveal]: the copy lands on the first target; reveal fades all targets in as it lands (the copy is their text). */
type Flight = [Element | null | undefined, Element[], string, boolean];

/** The element as a one-item target list, none when missing. */
const one = (el: Element | null | undefined) => (el ? [el] : []);

/** The whole text as one unchanged segment, none when empty. */
const plain = (text: string): Segment[] => (text ? [{ kind: "same", text }] : []);

/**
 * Lesson example player: command line and program chips, then input → pattern space (→ hold space) → output, the
 * step caption and controls. Stepping one frame forward flies copies of the moved text between the columns.
 * At the first frame and paused, everything above the controls lies under a frosted glass veil with a play icon
 * in a glass disc; on start the veil fades out and the disc grows away.
 */
export function Player({
	command,
	input,
	data,
	failed,
	frame,
	playing,
	onFirst,
	onPrev,
	onToggle,
	onNext,
	onTry,
	onPuzzle,
}: PlayerProps) {
	const t = useTexts();
	const tp = t.guide.player;
	const inputRef = useRef<HTMLOListElement>(null);
	const programRef = useRef<HTMLOListElement>(null);
	const patternRef = useRef<HTMLSpanElement>(null);
	const holdRef = useRef<HTMLSpanElement>(null);
	const outputRef = useRef<HTMLOListElement>(null);
	const shown = useRef(frame);

	const f = data?.frames[frame];
	const step = f?.step ?? null;

	// Only a step forward flies; a step back or a jump just redraws. A newer frame stops a flight still in the air.
	useLayoutEffect(() => {
		const before = shown.current;
		shown.current = frame;
		const current = data?.frames[frame];
		if (!current?.step || frame !== before + 1 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const { step, added, from } = current;
		const e = step.event;
		const pattern = patternRef.current;
		const hold = holdRef.current;
		const flights: Flight[] = [];
		if (e.kind === "read") flights.push([inputRef.current?.children[e.line - 1], one(pattern), step.pattern, true]);
		if (from) {
			const text = added.replace(/\n$/, "");
			const source = from === "pattern" ? pattern : programRef.current?.children[step.command ?? -1];
			// All new output lines are the target, so several printed at once appear together.
			const lines = Array.from(outputRef.current?.children ?? []).slice(-text.split("\n").length);
			flights.push([source, lines, text, true]);
		}
		const c = e.kind === "command" && !e.skipped ? e.command : null;
		if (c === "h" || c === "H" || c === "x")
			flights.push([pattern, one(hold), c === "x" ? step.hold : step.pattern, false]);
		if (c === "g" || c === "G" || c === "x")
			flights.push([hold, one(pattern), c === "x" ? step.pattern : step.hold, false]);
		const stops = flights.map(([a, b, text, reveal]) => (a && b.length && text ? fly(a, b, text, reveal) : null));
		// A change shows in two phases: removed text at once, added text after the flights have landed.
		const grow = Array.from(pattern?.querySelectorAll("ins") ?? []).map((el) =>
			el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 200, delay: FLY_MS, fill: "backwards" }),
		);
		return () => {
			stops.forEach((stop) => stop?.());
			grow.forEach((a) => a.cancel());
		};
	}, [data, frame]);

	const line = step?.line ?? 0;
	const skipped = step?.event.kind === "command" && step.event.skipped;
	const output = f?.output ? f.output.replace(/\n$/, "").split("\n") : [];
	const idle = !failed && frame === 0 && !playing;

	return (
		<div className={s.player} data-tour="example">
			<div className={s.stage}>
				{/* Stays mounted after the start, so the veil can fade out (and back in on a return to frame 0) */}
				{!failed && (
					<button
						type="button"
						className={`${s.start} ${idle ? "" : s.gone}`}
						aria-label={tp.play}
						disabled={!data || !idle}
						onClick={onToggle}>
						<span className={s.big}>
							<Icon name="play" size={34} />
						</span>
					</button>
				)}
				<div className={s.head}>
					<span className={s.label}>{tp.command}</span>
					<code className={s.line}>{command}</code>
					{step && data && <span className={s.cycle}>{t.hero.cycleOf(step.cycle, data.cycles)}</span>}
				</div>
				{data && (
					<div className={s.head}>
						<span className={s.label}>{tp.program}</span>
						<ol ref={programRef} className={s.program}>
							{data.program.map((code, i) => (
								<li key={i} className={i === step?.command ? (skipped ? s.skipped : s.on) : undefined}>
									{code}
								</li>
							))}
						</ol>
					</div>
				)}
				<div className={s.cols}>
					<div className={s.col}>
						<span className={s.label}>{tp.input}</span>
						<ol ref={inputRef} className={s.lines}>
							{input.map((text, i) => (
								<li key={i} className={i + 1 === line ? s.now : i + 1 < line ? s.done : undefined}>
									{text}
								</li>
							))}
						</ol>
					</div>
					<span className={s.arrow} aria-hidden="true">
						→
					</span>
					<div className={s.col}>
						<Space
							label={t.state.pattern}
							segments={f?.pattern ?? []}
							changed={!!step?.patternChanged}
							ref={patternRef}
						/>
						{data?.showHold && (
							<Space
								label={t.state.hold}
								segments={plain(step?.hold ?? "")}
								changed={!!step?.holdChanged}
								ref={holdRef}
							/>
						)}
					</div>
					<span className={s.arrow} aria-hidden="true">
						→
					</span>
					<div className={s.col}>
						<span className={s.label}>{tp.output}</span>
						<ol ref={outputRef} className={`${s.lines} ${s.out}`}>
							{output.map((text, i) => (
								<li key={i}>{text}</li>
							))}
						</ol>
					</div>
				</div>
				<div className={s.caption} aria-live="polite">
					{!step ? (
						<p>{tp.start}</p>
					) : step.event.kind === "endCycle" ? (
						<p>{f?.added ? tp.endPrinted : tp.endSilent}</p>
					) : (
						<StepExplain
							event={step.event}
							patternChanged={step.patternChanged}
							holdChanged={step.holdChanged}
						/>
					)}
				</div>
			</div>
			<div className={s.controls}>
				{failed ? (
					<p className={s.failed}>{tp.failed}</p>
				) : (
					<>
						<IconButton
							icon="restart"
							label={tp.first}
							variant="filled"
							disabled={!data}
							onClick={onFirst}
						/>
						<IconButton
							icon="stepBack"
							label={tp.prev}
							variant="filled"
							disabled={!data}
							onClick={onPrev}
						/>
						<IconButton
							icon={playing ? "pause" : "play"}
							label={playing ? tp.pause : tp.play}
							variant="primary"
							disabled={!data}
							onClick={onToggle}
						/>
						<IconButton icon="step" label={tp.next} variant="filled" disabled={!data} onClick={onNext} />
						{data && (
							<span className={s.dots} aria-hidden="true">
								{data.frames.map((_, i) => (
									<i key={i} className={i <= frame ? s.on : undefined} />
								))}
							</span>
						)}
					</>
				)}
				<PuzzleButton className={s.try} onClick={onPuzzle} />
				<TryButton onClick={onTry} />
			</div>
		</div>
	);
}

/** Pattern or hold space: removed text struck through, added marked, a newline as ↵ before the break, nothing as "prázdný". */
function Space({
	label,
	segments,
	changed,
	ref,
}: {
	label: string;
	segments: Segment[];
	changed: boolean;
	/** The text inside the box, where flights land. */
	ref: Ref<HTMLSpanElement>;
}) {
	const t = useTexts();
	return (
		<>
			<span className={s.label}>{label}</span>
			<div className={`${s.space} ${changed ? s.changed : ""}`}>
				<span ref={ref} className={segments.length ? undefined : s.empty}>
					{segments.length
						? segments.map((seg, i) =>
								seg.kind === "removed" ? (
									<del key={i} className={s.removed}>
										<NewlineText text={seg.text} />
									</del>
								) : seg.kind === "added" ? (
									<ins key={i} className={s.added}>
										<NewlineText text={seg.text} />
									</ins>
								) : (
									<Fragment key={i}>
										<NewlineText text={seg.text} />
									</Fragment>
								),
							)
						: t.state.empty}
				</span>
			</div>
		</>
	);
}

/** Flies a fixed-position copy of text from one element onto the first target; the returned stop cancels it and removes the copy. */
function fly(from: Element, to: Element[], text: string, reveal: boolean) {
	const a = from.getBoundingClientRect();
	const b = to[0].getBoundingClientRect();
	const copy = document.createElement("div");
	copy.className = s.flight;
	copy.textContent = text;
	copy.style.left = `${a.left}px`;
	copy.style.top = `${a.top}px`;
	document.body.append(copy);
	const move = copy.animate(
		[{ transform: "none" }, { transform: `translate(${b.left - a.left}px, ${b.top - a.top}px)` }],
		{ duration: FLY_MS, easing: "cubic-bezier(0.4, 0, 0.2, 1)" },
	);
	// onfinish, not .finished: that promise rejects on cancel
	move.onfinish = () => copy.remove();
	const fades = reveal
		? to.map((el) => el.animate([{ opacity: 0 }, { opacity: 0, offset: 0.8 }, { opacity: 1 }], FLY_MS))
		: [];
	return () => {
		move.cancel();
		fades.forEach((fade) => fade.cancel());
		copy.remove();
	};
}
