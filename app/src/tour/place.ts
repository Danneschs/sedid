/** A rectangle in the window, in px. */
export type Box = { left: number; top: number; width: number; height: number };

type Size = { width: number; height: number };

/** Space between the element and the bubble, and between the bubble and the window's edge. */
const GAP = 16;
const EDGE = 12;

const clamp = (x: number, max: number) => Math.max(EDGE, Math.min(x, max - EDGE));

/**
 * Where the bubble goes: beside the element (right, left, below, above; the first side it fits on), else over its lower
 * right corner. Without an element it is in the middle of the window. It never leaves the window.
 */
export function place(target: Box | null, bubble: Size, view: Size): { left: number; top: number } {
	if (!target) return { left: (view.width - bubble.width) / 2, top: (view.height - bubble.height) / 2 };
	const right = target.left + target.width;
	const bottom = target.top + target.height;
	const wide = bubble.width + GAP + EDGE;
	const tall = bubble.height + GAP + EDGE;
	const at = (left: number, top: number) => ({
		left: clamp(left, view.width - bubble.width),
		top: clamp(top, view.height - bubble.height),
	});
	if (view.width - right >= wide) return at(right + GAP, target.top);
	if (target.left >= wide) return at(target.left - GAP - bubble.width, target.top);
	if (view.height - bottom >= tall) return at(target.left, bottom + GAP);
	if (target.top >= tall) return at(target.left, target.top - GAP - bubble.height);
	return at(right - GAP - bubble.width, bottom - GAP - bubble.height);
}
