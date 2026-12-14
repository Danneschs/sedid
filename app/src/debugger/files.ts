// The debugger's virtual files (the tabs). Pure functions used by useDebugger, and their storage used by DebuggerPage.
import type { SedFile } from "../shared/sed/types";
import type { FileNameError } from "./types";

/** Why file `name` cannot be renamed to `next`; null = it can. */
export function nameError(files: SedFile[], name: string, next: string): FileNameError | null {
	if (next.trim() === "") return "empty";
	if (next.includes("/") || next === "." || next === "..") return "slash";
	if (next !== name && files.some((f) => f.name === next)) return "taken";
	return null;
}

/** First free name of the form soubor1.txt, soubor2.txt, … */
export function newFileName(files: SedFile[]): string {
	let n = 1;
	while (files.some((f) => f.name === `soubor${n}.txt`)) n++;
	return `soubor${n}.txt`;
}

/**
 * The tabs after a run: files sed changed (-i, w) take its text, files it created are added, tab order is kept.
 * Only files that differ from `before` (what sed got) are taken, so edits made while sed ran survive.
 */
export function mergeFiles(tabs: SedFile[], before: SedFile[], after: SedFile[]): SedFile[] {
	const changed = after.filter((a) => before.find((b) => b.name === a.name)?.text !== a.text);
	const updated = tabs.map((t) => changed.find((c) => c.name === t.name) ?? t);
	return [...updated, ...changed.filter((c) => !tabs.some((t) => t.name === c.name))];
}

/** localStorage key of the saved tabs. */
const STORAGE_KEY = "sed-id:files";

/** The tabs saved by saveFiles; null when none are saved, the data is not a file list, or the browser refuses storage. */
export function loadFiles(): SedFile[] | null {
	try {
		const files: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? "null");
		const valid =
			Array.isArray(files) && files.every((f) => typeof f?.name === "string" && typeof f?.text === "string");
		return valid ? files : null;
	} catch {
		return null;
	}
}

/** Saves the tabs for the next visit. A refused or full storage is ignored: the app works, the tabs are not kept. */
export function saveFiles(files: SedFile[]) {
	try {
		localStorage.setItem(STORAGE_KEY, JSON.stringify(files));
	} catch {
		// nothing to do: storage is a convenience, not the source of truth
	}
}
