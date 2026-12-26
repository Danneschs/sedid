import { useEffect, useId, useRef, useState } from "react";
import { Button } from "../../shared/components/ui/Button";
import { useTexts } from "../../shared/lang";
import { place, type Box } from "../place";
import { TOUR_PARTS, type Stop } from "../stops";
import s from "./Tour.module.css";

type TourProps = {
	stops: Stop[];
	index: number;
	/** Next and Back; the number after the last stop ends the tour. */
	onGo?: (index: number) => void;
	/** Skip or Esc. */
	onEnd?: () => void;
};

/** How far the highlight reaches around the element, in px. */
const PAD = 6;
/** How long a stop waits for its element (a run, the puzzle's download) before it shows without a highlight, in ms. */
const PATIENCE = 1000;

/** What is drawn: a stop, the highlighted box (null = nothing to point at) and the bubble's position. */
type Shown = { index: number; hole: Box | null; left: number; top: number };

/** The element's box with PAD around it, cut to the window; null when it is missing, has no size or lies outside. */
function boxOf(el: Element | null): Box | null {
	const r = el?.getBoundingClientRect();
	if (!r?.width || !r.height) return null;
	const left = Math.max(r.left - PAD, 0);
	const top = Math.max(r.top - PAD, 0);
	const width = Math.min(r.right + PAD, innerWidth) - left;
	const height = Math.min(r.bottom + PAD, innerHeight) - top;
	return width > 0 && height > 0 ? { left, top, width, height } : null;
}

/**
 * The tour over the running app: everything is dimmed but the element of the current stop, with a bubble that explains
 * it. A modal <dialog> over the whole window, so the app under it cannot be clicked. → and ← move, Esc ends it.
 */
export function Tour({ stops, index, onGo, onEnd }: TourProps) {
	const t = useTexts();
	const dialog = useRef<HTMLDialogElement>(null);
	const bubble = useRef<HTMLDivElement>(null);
	const next = useRef<HTMLButtonElement>(null);
	/** The other dialogs open in the last frame. */
	const below = useRef<Element[]>([]);
	const titleId = useId();
	const [shown, setShown] = useState<Shown | null>(null);

	useEffect(() => {
		const el = dialog.current;
		el?.showModal();
		return () => el?.close();
	}, []);

	// Every frame: the element can appear late (sed runs, the puzzle downloads), move and grow (panels are animated,
	// the window is resized), and no single event covers all of that.
	useEffect(() => {
		const since = performance.now();
		let scrolled = false;
		let frame = requestAnimationFrame(function follow() {
			frame = requestAnimationFrame(follow);
			const own = dialog.current;
			if (!own || !bubble.current) return;
			// a modal opened after the tour (the puzzle) lies over it; opening the tour again puts it back on top
			const others = [...document.querySelectorAll("dialog[open]")].filter((d) => d !== own);
			if (others.some((d) => !below.current.includes(d))) {
				const focused = own.contains(document.activeElement) ? document.activeElement : null;
				own.close();
				own.showModal();
				((focused as HTMLElement | null) ?? next.current)?.focus();
			}
			below.current = others;

			const { target } = stops[index];
			const el = target === null ? null : document.querySelector(target);
			const r = el?.getBoundingClientRect();
			// once per stop, as soon as the element is there: in a narrow window the page scrolls
			if (r?.height && !scrolled) {
				scrolled = true;
				if (r.top < 0 || r.bottom > innerHeight) el?.scrollIntoView({ block: "nearest" });
			}
			const hole = boxOf(el);
			if (target !== null && !hole && performance.now() - since < PATIENCE) return;
			const size = { width: bubble.current.offsetWidth, height: bubble.current.offsetHeight };
			const now: Shown = { index, hole, ...place(hole, size, { width: innerWidth, height: innerHeight }) };
			setShown((last) => (JSON.stringify(last) === JSON.stringify(now) ? last : now));
		});
		return () => cancelAnimationFrame(frame);
	}, [stops, index]);

	// The bubble is hidden until it has a place, and a hidden button takes no focus. On the first stop Back is disabled,
	// so the focus it had would be lost.
	const waiting = shown === null;
	const first = index === 0;
	useEffect(() => {
		if (!waiting || first) next.current?.focus();
	}, [waiting, first]);

	// On the window and before anyone else: the debugger's shortcuts must not step the example under the tour.
	useEffect(() => {
		function onKey(e: KeyboardEvent) {
			e.stopPropagation();
			// with a modifier the key belongs to the browser (Alt+← is Back)
			if (e.altKey || e.ctrlKey || e.metaKey) return;
			// the bubbles name these keys, and the browser would reload the page on F5
			if (["F5", "F9", "F10"].includes(e.key)) e.preventDefault();
			// a held arrow, or Enter on the focused Next, would run through the whole tour
			if (e.repeat) {
				if (e.key === "Enter") e.preventDefault();
				return;
			}
			if (e.key === "ArrowRight") onGo?.(index + 1);
			else if (e.key === "ArrowLeft" && index > 0) onGo?.(index - 1);
		}
		window.addEventListener("keydown", onKey, true);
		return () => window.removeEventListener("keydown", onKey, true);
	});

	const { hole } = shown ?? { hole: null };
	const { id, target, part } = stops[shown?.index ?? index];
	const [title, text] = t.tour.stops[id];
	return (
		<dialog
			ref={dialog}
			className={s.tour}
			aria-labelledby={titleId}
			onCancel={(e) => {
				e.preventDefault();
				onEnd?.();
			}}>
			<div className={`${s.hole} ${hole ? "" : s.none}`} style={hole ?? undefined} />
			<div
				ref={bubble}
				className={`${s.bubble} ${target === null ? s.intro : ""} ${waiting ? s.waiting : ""}`}
				style={{ left: shown?.left, top: shown?.top }}>
				{part && (
					<ul className={s.parts} aria-label={t.nav.label}>
						{TOUR_PARTS.map((p) => (
							<li key={p} aria-current={p === part || undefined}>
								{t.tour.scopes[p][0]}
							</li>
						))}
					</ul>
				)}
				<div aria-live="polite">
					<div className={s.head}>
						<h2 id={titleId}>{title}</h2>
						<span className={s.count}>{t.tour.position((shown?.index ?? index) + 1, stops.length)}</span>
					</div>
					<p>{text}</p>
				</div>
				<div className={s.buttons}>
					<Button size="sm" className={s.skip} onClick={onEnd}>
						{t.tour.skip}
					</Button>
					<Button size="sm" disabled={first} onClick={() => onGo?.(index - 1)}>
						{t.tour.back}
					</Button>
					<Button ref={next} size="sm" variant="primary" onClick={() => onGo?.(index + 1)}>
						{index === stops.length - 1 ? t.tour.done : t.tour.next}
					</Button>
				</div>
			</div>
		</dialog>
	);
}
