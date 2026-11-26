/** URL paths of the routed sections. */
export const routes = {
	guide: "/guide",
	debugger: "/debugger",
} as const;

/** Sections shown as a modal over the current page (opened from the navbar, no URL). */
export type ModalId = "puzzle" | "about" | "share";
