// Animated changes of the whole page (color scheme, language, section) through the View Transitions API.

/** What changes; theme.css animates each kind by <html data-transition>. */
export type TransitionKind = "scheme" | "lang" | "page";

/** The transition started last; the one whose end removes <html data-transition>. */
let latest: ViewTransition | null = null;

/**
 * Runs `update` (a DOM change, or a state change inside flushSync) as a view transition of the given kind; while it
 * runs, <html data-transition> names the kind. Without View Transitions or with reduced motion `update` runs at once
 * and the result is null.
 */
export function transition(kind: TransitionKind, update: () => void): ViewTransition | null {
	if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
		update();
		return null;
	}
	const root = document.documentElement;
	root.dataset.transition = kind;
	const t = document.startViewTransition(update);
	latest = t;
	// a newer transition (even of the same kind, as after a double click) skips this one, which then ends while the
	// newer one still needs its kind: only the latest removes it
	void t.finished.finally(() => {
		if (latest === t) delete root.dataset.transition;
	});
	return t;
}
