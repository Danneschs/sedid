import { useEffect, useEffectEvent, useRef } from "react";
import { useTexts } from "../../shared/lang";
import s from "./Fireworks.module.css";

/** How long the whole show takes, in ms; it fades at its end (Fireworks.module.css). */
const SHOW = 6500;
/** Rockets, and the time between two of them in s. */
const ROCKETS = 12;
const PAUSE = 0.35;
/** What a rocket bursts into: every fourth spark is a dog (s/🐱/🐶/), the others are pieces of sed scripts. */
const SPARKS = 28;
const DOG = "🐶";
const PIECES = ["s", "p", "d", "g", "h", "G", "H", "x", "N", "D", "$!d", "{", "}", "/", "-n", "^", "$", ".*"];
/** Theme colors of the sparks; every burst has one. */
const COLORS = ["--sec-1", "--sec-2", "--sec-3", "--sec-4", "--signal", "--stop"];

/** One flying glyph; times in s, lengths in px. A rocket slows down to a stop at the end of its life and bursts. */
type Glyph = {
	text: string;
	color: string;
	size: number;
	x: number;
	y: number;
	vx: number;
	vy: number;
	gravity: number;
	age: number;
	life: number;
	rocket?: boolean;
};

/** A random number from `min` to `max`, a random item. */
const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** A cat at the bottom edge, thrown so that it stops in the upper half of the window. */
function rocket(width: number, height: number): Glyph {
	const life = between(0.9, 1.3);
	const rise = height * between(0.5, 0.85);
	return {
		text: "🐱",
		color: "#000",
		size: 34,
		x: width * between(0.12, 0.88),
		y: height,
		vx: between(-60, 60),
		vy: (-2 * rise) / life,
		gravity: (2 * rise) / life ** 2,
		age: 0,
		life,
		rocket: true,
	};
}

/** The sparks of a rocket that burst at x, y. */
function burst({ x, y }: Glyph, color: string): Glyph[] {
	return Array.from({ length: SPARKS }, (_, i) => {
		const angle = (i / SPARKS) * 2 * Math.PI;
		const speed = between(90, 330);
		return {
			text: i % 4 ? pick(PIECES) : DOG,
			color,
			size: between(17, 27),
			x,
			y,
			vx: Math.cos(angle) * speed,
			vy: Math.sin(angle) * speed,
			gravity: 170,
			age: 0,
			life: between(1.1, 2),
		};
	});
}

/**
 * The end of a finished tour: cats fly up over the app and burst into dogs and sed commands, while the caption makes its
 * own substitution. The app under it can be used at once; onDone is called when the show is over or Esc ends it. With
 * reduced motion only the caption shows.
 */
export function Fireworks({ onDone }: { onDone?: () => void }) {
	const { finale } = useTexts().tour;
	const canvas = useRef<HTMLCanvasElement>(null);

	const done = useEffectEvent(() => onDone?.());
	useEffect(() => {
		const timer = setTimeout(() => done(), SHOW);
		const onKey = (e: KeyboardEvent) => e.key === "Escape" && done();
		window.addEventListener("keydown", onKey);
		return () => {
			clearTimeout(timer);
			window.removeEventListener("keydown", onKey);
		};
	}, []);

	useEffect(() => {
		const el = canvas.current;
		const draw = el?.getContext("2d");
		if (!el || !draw || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		let width = 0;
		let height = 0;
		/** Gives the canvas the size of the window; that also resets its drawing state. */
		function fit() {
			if (!el || !draw || (width === innerWidth && height === innerHeight)) return;
			width = innerWidth;
			height = innerHeight;
			el.width = width * devicePixelRatio;
			el.height = height * devicePixelRatio;
			draw.scale(devicePixelRatio, devicePixelRatio);
			draw.textAlign = "center";
			draw.textBaseline = "middle";
		}
		const theme = getComputedStyle(document.documentElement);
		const mono = theme.getPropertyValue("--font-mono");

		let last = performance.now();
		let clock = 0;
		let launched = 0;
		let flying: Glyph[] = [];
		let frame = requestAnimationFrame(function show(now) {
			// a window in the background gets no frames: go on from where the show stopped, do not jump
			const dt = Math.min((now - last) / 1000, 0.05);
			last = now;
			clock += dt;
			fit();
			if (launched < ROCKETS && clock > launched * PAUSE) {
				launched++;
				flying.push(rocket(width, height));
			}
			flying = flying.flatMap((g) => {
				if (g.age < g.life) return [g];
				return g.rocket ? burst(g, theme.getPropertyValue(pick(COLORS))) : [];
			});
			draw.clearRect(0, 0, width, height);
			for (const g of flying) {
				g.age += dt;
				g.vy += g.gravity * dt;
				g.x += g.vx * dt;
				g.y += g.vy * dt;
				draw.globalAlpha = g.rocket ? 1 : Math.max(0, 1 - (g.age / g.life) ** 2);
				draw.fillStyle = g.color;
				draw.font = `600 ${g.size}px ${mono}`;
				draw.fillText(g.text, g.x, g.y);
			}
			if (launched < ROCKETS || flying.length) frame = requestAnimationFrame(show);
		});
		return () => cancelAnimationFrame(frame);
	}, []);

	return (
		<div className={s.show}>
			<canvas ref={canvas} className={s.canvas} aria-hidden />
			<div className={s.caption}>
				<p className={s.text}>
					<span className={s.before} aria-hidden>
						{finale.before}
					</span>
					<span className={s.after} role="status">
						{finale.after}
					</span>
				</p>
				<code className={s.command} aria-hidden>
					{finale.command}
				</code>
			</div>
		</div>
	);
}
