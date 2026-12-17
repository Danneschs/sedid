// Dark or light colors of the whole app: theme.css switches its tokens on <html data-theme>.

/** The app's color scheme; dark is the default. */
export type ColorScheme = "dark" | "light";

/** localStorage key; index.html reads it too, before the first paint. */
const KEY = "sed-id:theme";

/** The scheme on the page now: set by index.html from the saved choice, dark when nothing is saved. */
export const currentScheme = (): ColorScheme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/** Switches the page to a scheme and saves it. A refused storage is ignored: the choice then lasts until reload. */
export function setScheme(scheme: ColorScheme) {
	document.documentElement.dataset.theme = scheme;
	try {
		localStorage.setItem(KEY, scheme);
	} catch {
		// storage is a convenience
	}
}
