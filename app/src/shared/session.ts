// The debugger's work outside the page: kept in localStorage between visits and passed on by a share link.
import { parsePath } from "react-router";
import { routes, type DebuggerState } from "../routes";
import type { SedFile } from "./sed/types";

/**
 * localStorage keys: the debugger's tabs, the command of its last run (for the share link), the UI language, the color
 * scheme (index.html reads that one too, before the first paint).
 */
const KEYS = { files: "sed-id:files", command: "sed-id:command", lang: "sed-id:lang", scheme: "sed-id:theme" };

/** Route query of a share link before its data: #/debugger?s=… */
const LINK_PREFIX = "?s=";
/** Route query of a puzzle link: the command the puzzle opens as blocks. */
const PUZZLE_PREFIX = "?p=";

/** Whether x is a tab list the debugger allows: names not blank, without a slash, not . or .., each once. */
function isFiles(x: unknown): x is SedFile[] {
	return (
		Array.isArray(x) &&
		x.every(
			(f) =>
				typeof f?.text === "string" &&
				typeof f?.name === "string" &&
				f.name.trim() !== "" &&
				!f.name.includes("/") &&
				f.name !== "." &&
				f.name !== "..",
		) &&
		new Set(x.map((f) => f.name)).size === x.length
	);
}

/** A localStorage value; null when it is missing or the browser refuses storage. */
function read(key: string): string | null {
	try {
		return localStorage.getItem(key);
	} catch {
		return null;
	}
}

/** Writes a localStorage value. A refused or full storage is ignored: the app works, nothing is kept. */
function write(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
	} catch {
		// storage is a convenience, not the source of truth
	}
}

/** The tabs saved by saveFiles; null when none are saved or the data is not a valid tab list. */
export function loadFiles(): SedFile[] | null {
	try {
		const files: unknown = JSON.parse(read(KEYS.files) ?? "null");
		return isFiles(files) ? files : null;
	} catch {
		return null;
	}
}

/** Saves the tabs for the next visit and for the share link. */
export const saveFiles = (files: SedFile[]) => write(KEYS.files, JSON.stringify(files));

/** The command saved by saveCommand; "" when none is. */
export const loadCommand = () => read(KEYS.command) ?? "";

/** Saves the command the share link runs. */
export const saveCommand = (command: string) => write(KEYS.command, command);

/** The UI language saved by saveLang, unchecked; null when none is. */
export const loadLang = () => read(KEYS.lang);

/** Saves the UI language chosen in the navbar. */
export const saveLang = (lang: string) => write(KEYS.lang, lang);

/** Saves the color scheme chosen in the navbar. */
export const saveScheme = (scheme: string) => write(KEYS.scheme, scheme);

/** Most data a share link may carry, in MB before compression: keeps a crafted link from blowing up into a huge page. */
export const LINK_LIMIT_MB = 1;
const LINK_LIMIT = LINK_LIMIT_MB * 1024 * 1024;

/** What a share link gives: its state, "tooLarge" (over LINK_LIMIT_MB), or null (no link, broken or not valid). */
export type SharedLink = DebuggerState | "tooLarge" | null;

/** Compresses bytes with deflate-raw. */
async function deflate(bytes: Uint8Array<ArrayBuffer>) {
	const stream = new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"));
	return new Uint8Array(await new Response(stream).arrayBuffer());
}

/** Decompresses deflate-raw bytes into UTF-8 text; null as soon as the text passes LINK_LIMIT. */
async function inflate(bytes: Uint8Array<ArrayBuffer>): Promise<string | null> {
	const reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
	const decoder = new TextDecoder();
	let text = "";
	let size = 0;
	for (let chunk = await reader.read(); !chunk.done; chunk = await reader.read()) {
		size += chunk.value.length;
		if (size > LINK_LIMIT) {
			void reader.cancel();
			return null;
		}
		text += decoder.decode(chunk.value, { stream: true });
	}
	return text + decoder.decode();
}

/**
 * The route query in a page hash (window.location.hash), parsed as HashRouter parses it: `#/debugger?s=…#x` → `?s=…`;
 * "" when there is none. For code that runs outside the router.
 */
export const hashSearch = (hash: string) => parsePath(hash.slice(1)).search ?? "";

/** Whether `search` (the route query, location.search under HashRouter) holds a share link, without decoding it. */
export const isShareLink = (search: string) => search.startsWith(LINK_PREFIX);

/**
 * A link that opens the debugger of the app at `appUrl` (origin + path of the page, without the hash) with these tabs
 * and runs the command; null when the data passes LINK_LIMIT_MB. The data goes into the hash, so it never reaches a
 * server: [command, name, text, …] as JSON, deflate-raw, base64url.
 */
export async function shareLink({ command, files }: DebuggerState, appUrl: string): Promise<string | null> {
	const data = await pack(JSON.stringify([command, ...files.flatMap((f) => [f.name, f.text])]));
	return data && `${appUrl}#${routes.debugger}${LINK_PREFIX}${data}`;
}

/** Text as link data: deflate-raw, base64url; null when the text passes LINK_LIMIT_MB. */
async function pack(text: string) {
	const utf8 = new TextEncoder().encode(text);
	if (utf8.length > LINK_LIMIT) return null;
	let bytes = "";
	for (const b of await deflate(utf8)) bytes += String.fromCharCode(b);
	return btoa(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

/** Text of link data (see pack); null past LINK_LIMIT_MB. Throws on data that is not base64url deflate. */
async function unpack(data: string) {
	const base64 = data.replace(/-/g, "+").replace(/_/g, "/");
	return inflate(Uint8Array.from(atob(base64), (c) => c.charCodeAt(0)));
}

/**
 * A link that opens the debugger of the app at `appUrl` with the puzzle over it, the command turned into blocks;
 * null past LINK_LIMIT_MB. Like shareLink, the data stays in the hash.
 */
export async function puzzleLink(command: string, appUrl: string): Promise<string | null> {
	const data = await pack(command);
	return data && `${appUrl}#${routes.debugger}${PUZZLE_PREFIX}${data}`;
}

/** Whether `search` (the route query) holds a puzzle link, without decoding it. */
export const isPuzzleLink = (search: string) => search.startsWith(PUZZLE_PREFIX);

/** The command a puzzle link's route query carries; null for another query, broken data or data past the limit. */
export async function readPuzzleLink(search: string): Promise<string | null> {
	if (!isPuzzleLink(search)) return null;
	try {
		return await unpack(search.slice(PUZZLE_PREFIX.length));
	} catch {
		return null;
	}
}

/** What a share link's route query carries (see SharedLink). */
export async function readShareLink(search: string): Promise<SharedLink> {
	if (!isShareLink(search)) return null;
	try {
		const text = await unpack(search.slice(LINK_PREFIX.length));
		if (text === null) return "tooLarge";
		const list: unknown = JSON.parse(text);
		if (!Array.isArray(list) || typeof list[0] !== "string" || list.length % 2 === 0) return null;
		const files = Array.from({ length: (list.length - 1) / 2 }, (_, i) => ({
			name: list[2 * i + 1],
			text: list[2 * i + 2],
		}));
		return isFiles(files) ? { command: list[0], files } : null;
	} catch {
		return null;
	}
}

/** The share link decoded at startup by openShareLink, with the route query it came from. */
let opened: { search: string; link: SharedLink } | null = null;

/** Decodes the share link in `search` before the first render (decompression is async), for sharedLink. */
export async function openShareLink(search: string) {
	opened = { search, link: await readShareLink(search) };
}

/** What the share link in `search` carries, when openShareLink decoded it; null otherwise. Synchronous, for the first render. */
export const sharedLink = (search: string): SharedLink => (opened?.search === search ? opened.link : null);
