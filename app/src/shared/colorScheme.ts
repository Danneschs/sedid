// Dark or light colors of the whole app: theme.css switches its tokens on <html data-theme>.
import { saveScheme } from "./session";

/** The app's color scheme. */
export type ColorScheme = "dark" | "light";

/** The scheme on the page now, set by index.html before the first paint: the saved choice, else the system's. */
export const currentScheme = (): ColorScheme => (document.documentElement.dataset.theme === "light" ? "light" : "dark");

/** Switches the page to a scheme and saves it for the next visit. */
export function setScheme(scheme: ColorScheme) {
	document.documentElement.dataset.theme = scheme;
	saveScheme(scheme);
}
