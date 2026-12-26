import { useEffect, useEffectEvent, useRef } from "react";
import { useTexts } from "../../shared/lang";
import s from "./Fireworks.module.css";

/** How long the whole show takes, in ms; it fades at its end (Fireworks.module.css). */
const SHOW = 6500;
/** Rockets, and the time between two of them in s. */
const ROCKETS = 12;
const PAUSE = 0.32;
/** Pieces of confetti in a burst, and the theme colors they take. */
const PIECES = 44;
const COLORS = ["--sec-1", "--sec-2", "--sec-3", "--sec-4", "--signal", "--stop"];
/** How fast the air stops a piece of confetti, per s. */
const DRAG = 1.8;

/**
 * One flying triangle or square; times in s, lengths in px, angles in radians. A rocket slows down to a stop at the end
 * of its life and bursts.
 */
type Piece = {
	triangle: boolean;
	color: string;
	size: number;
	x: number;
	y: number;
	vx: number;
	vy: number;
	gravity: number;
	angle: number;
	/** Radians per s. */
	spin: number;
	age: number;
	life: number;
	rocket?: boolean;
};

/** A random number from `min` to `max`, a random item. */
const between = (min: number, max: number) => min + Math.random() * (max - min);
const pick = <T,>(list: T[]) => list[Math.floor(Math.random() * list.length)];

/** What a rocket and a piece of confetti have in common: a random shape, color and turn. */
const shape = (colors: string[]) => ({
	triangle: Math.random() < 0.5,
	color: pick(colors),
	angle: between(0, 2 * Math.PI),
	spin: between(-9, 9),
	age: 0,
});

/** A piece at the bottom edge, thrown so that it stops in the upper part of the window. */
function rocket(width: number, height: number, colors: string[]): Piece {
	const life = between(0.9, 1.3);
	const rise = height * between(0.5, 0.85);
	return {
		...shape(colors),
		size: 16,
		x: width * between(0.12, 0.88),
		y: height,
		vx: between(-60, 60),
		vy: (-2 * rise) / life,
		gravity: (2 * rise) / life ** 2,
		life,
		rocket: true,
	};
}

/** The confetti of a rocket that burst at x, y. */
function burst({ x, y }: Piece, colors: string[]): Piece[] {
	return Array.from({ length: PIECES }, (_, i) => {
		const direction = (i / PIECES) * 2 * Math.PI;
		const speed = between(80, 620);
		return {
			...shape(colors),
			size: between(8, 15),
			x,
			y,
			vx: Math.cos(direction) * speed,
			vy: Math.sin(direction) * speed,
			gravity: 260,
			life: between(1.4, 2.6),
		};
	});
}

/** Draws a piece around its middle. */
function drawPiece(draw: CanvasRenderingContext2D, { triangle, color, size, x, y, angle }: Piece, alpha: number) {
	const r = size / 2;
	draw.save();
	draw.translate(x, y);
	draw.rotate(angle);
	draw.globalAlpha = alpha;
	draw.fillStyle = color;
	draw.beginPath();
	if (triangle) {
		draw.moveTo(0, -r);
		draw.lineTo(r, r);
		draw.lineTo(-r, r);
	} else draw.rect(-r, -r, size, size);
	draw.fill();
	draw.restore();
}

/**
 * The end of a finished tour: rockets fly up over the app and burst into confetti, triangles and squares, while the
 * caption makes its own substitution. The app under it can be used at once; onDone is called when the show is over or Esc ends it. With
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
		}
		const theme = getComputedStyle(document.documentElement);
		const colors = COLORS.map((name) => theme.getPropertyValue(name));

		let last = performance.now();
		let clock = 0;
		let launched = 0;
		let flying: Piece[] = [];
		let frame = requestAnimationFrame(function show(now) {
			// a window in the background gets no frames: go on from where the show stopped, do not jump
			const dt = Math.min((now - last) / 1000, 0.05);
			last = now;
			clock += dt;
			fit();
			if (launched < ROCKETS && clock > launched * PAUSE) {
				launched++;
				flying.push(rocket(width, height, colors));
			}
			flying = flying.flatMap((p) => {
				if (p.age < p.life) return [p];
				return p.rocket ? burst(p, colors) : [];
			});
			draw.clearRect(0, 0, width, height);
			for (const p of flying) {
				p.age += dt;
				p.vy += p.gravity * dt;
				if (!p.rocket) {
					p.vx *= 1 - DRAG * dt;
					p.vy *= 1 - DRAG * dt;
				}
				p.x += p.vx * dt;
				p.y += p.vy * dt;
				p.angle += p.spin * dt;
				drawPiece(draw, p, p.rocket ? 1 : Math.max(0, 1 - (p.age / p.life) ** 3));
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
