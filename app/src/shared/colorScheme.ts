// Dark or light colors of the whole app: theme.css switches its tokens on <html data-theme>.
import { saveScheme } from "./session";

/** The app's color scheme. */
export type ColorScheme = "dark" | "light";

/** How long the new colors take to spread over the page, in ms. */
const SPREAD_MS = 600;

/** The scheme on the page now, set by index.html before the first paint: the saved choice, else the system's. */
export const currentScheme = (): ColorScheme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/**
 * Switches the page to a scheme and saves it. With `from` (a point in the window, e.g. the switch) the new colors
 * spread from it in a growing circle; `update` runs inside the switch, so a state change it makes (the switch's icon)
 * shows already in the new colors. Without View Transitions or with reduced motion the switch is instant.
 */
export function setScheme(scheme: ColorScheme, from?: { x: number; y: number }, update?: () => void) {
	saveScheme(scheme);
	const apply = () => {
		document.documentElement.dataset.theme = scheme;
		update?.();
	};
	if (!from || !document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches)
		return apply();

	const transition = document.startViewTransition(apply);
	// the circle ends at the window corner farthest from its center
	const radius = Math.hypot(Math.max(from.x, innerWidth - from.x), Math.max(from.y, innerHeight - from.y));
	transition.ready
		.then(() =>
			document.documentElement.animate(
				{
					clipPath: [
						`circle(0 at ${from.x}px ${from.y}px)`,
						`circle(${radius}px at ${from.x}px ${from.y}px)`,
					],
				},
				{ duration: SPREAD_MS, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" },
			),
		)
		.catch(() => {
			// skipped transition (e.g. another one started): the colors are switched anyway
		});
}
