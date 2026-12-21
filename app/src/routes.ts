import type { TerminalEntry } from "./debugger/types";
import type { RefTopic } from "./guide/types";
import type { SedFile } from "./shared/sed/types";

/** URL paths of the routed sections. */
export const routes = {
	guide: "/guide",
	debugger: "/debugger",
	/** A guide lesson, 1-based. */
	lesson: (n: number) => `/guide/lekce/${n}` as const,
	/** A guide reference topic. */
	topic: (t: RefTopic) => `/guide/prirucka/${t}` as const,
};

/** Sections shown as a modal over the current page (opened from the navbar, no URL). */
export type ModalId = "puzzle" | "about" | "share";

/**
 * An example the debugger opens on start, sent by the guide as router state ("Vyzkoušet v debuggeru") or carried by
 * a share link: the files to open, the command to run and (share link) the terminal entries before it.
 */
export type DebuggerState = { command: string; files: SedFile[]; log?: TerminalEntry[] };
