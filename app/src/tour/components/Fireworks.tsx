import { useEffect, useEffectEvent, useRef } from "react";
import { useTexts } from "../../shared/lang";
import s from "./Fireworks.module.css";

/** How long the whole show takes, in ms; it fades at its end (Fireworks.module.css). */
const SHOW = 6500;
/** Rockets, and the time between two of them in s. */
const ROCKETS = 8;
const PAUSE = 0.5;
/** Pieces of confetti in a burst, and their shades: from the --signal of the light scheme to a tint of the dark one. */
const PIECES = 28;
const BLUES = ["#1d4ea0", "#3568c4", "#5585d8", "#7fa6e8", "#a9c4f2"];
/** How fast the air stops a piece of confetti, per s. */
const DRAG = 1.8;

/**
 * One flying triangle or square; times in s, lengths in px, angles in radians. A rocket slows down to a stop at the end
 * of its life and bursts.
 */
type Piece = {
	triangle: boolean;
	color: string;
	/** Color of the outline; only rockets have one, so a black or white piece is seen on any background. */
	outline?: string;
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

/** What a rocket and a piece of confetti have in common: a random shape and turn. */
const shape = () => ({
	triangle: Math.random() < 0.5,
	angle: between(0, 2 * Math.PI),
	spin: between(-6, 6),
	age: 0,
});

/**
 * A piece at the bottom edge, thrown so that it stops in the upper part of the window. `blackWhite` = the text and the
 * card color of the scheme: one fills it, the other outlines it.
 */
function rocket(width: number, height: number, blackWhite: string[]): Piece {
	const [color, outline] = Math.random() < 0.5 ? blackWhite : blackWhite.toReversed();
	const life = between(0.9, 1.3);
	const rise = height * between(0.5, 0.85);
	return {
		...shape(),
		color,
		outline,
		size: 13,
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
function burst({ x, y }: Piece): Piece[] {
	return Array.from({ length: PIECES }, (_, i) => {
		const direction = (i / PIECES) * 2 * Math.PI;
		const speed = between(60, 460);
		return {
			...shape(),
			color: pick(BLUES),
			size: between(6, 12),
			x,
			y,
			vx: Math.cos(direction) * speed,
			vy: Math.sin(direction) * speed,
			gravity: 200,
			life: between(1.4, 2.6),
		};
	});
}

/** Draws a piece around its middle. */
function drawPiece(
	draw: CanvasRenderingContext2D,
	{ triangle, color, outline, size, x, y, angle }: Piece,
	alpha: number,
) {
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
		draw.closePath();
	} else draw.rect(-r, -r, size, size);
	draw.fill();
	if (outline) {
		draw.strokeStyle = outline;
		draw.lineWidth = 1.5;
		draw.stroke();
	}
	draw.restore();
}

/**
 * The end of a finished tour: black and white triangles and squares fly up over the app and burst into blue
 * confetti, while the caption makes its own substitution. The app under it can be used at once; onDone is called when the show is over or Esc ends it. With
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
		const blackWhite = [theme.getPropertyValue("--ink"), theme.getPropertyValue("--surface")];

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
				flying.push(rocket(width, height, blackWhite));
			}
			flying = flying.flatMap((p) => {
				if (p.age < p.life) return [p];
				return p.rocket ? burst(p) : [];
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
