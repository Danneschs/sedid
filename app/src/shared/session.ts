// The debugger's work outside the page: kept in localStorage between visits and passed on by a share link.
import { parsePath } from "react-router";
import { routes, type DebuggerState } from "../routes";
import type { TerminalEntry, TerminalNotice } from "../debugger/types";
import { SHELL_ERRORS } from "./sed/shell";
import type { SedFile } from "./sed/types";

/**
 * localStorage keys: the debugger's tabs, the command of its last run and the terminal entries before it (both for the
 * share link), the UI language, the color scheme (index.html reads that one too, before the first paint), whether the
 * tour was offered.
 */
const KEYS = {
	files: "sed-id:files",
	command: "sed-id:command",
	log: "sed-id:log",
	lang: "sed-id:lang",
	scheme: "sed-id:theme",
	tour: "sed-id:tour",
};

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

const NOTICES: TerminalNotice[] = ["limit", "tooLarge", "noInput"];
const optional = (x: unknown, test: (x: unknown) => boolean) => x === undefined || test(x);
const isString = (x: unknown) => typeof x === "string";

/** Whether x is a terminal log the terminal can show. A stepped entry is not one: the link runs that command again. */
function isLog(x: unknown): x is TerminalEntry[] {
	return (
		Array.isArray(x) &&
		x.every(
			(e) =>
				isString(e?.command) &&
				isString(e.output) &&
				optional(e.error, isString) &&
				optional(e.failed, isString) &&
				optional(e.refusal, (r) => (SHELL_ERRORS as readonly unknown[]).includes(r)) &&
				optional(e.notice, (n) => {
					const { kind, steps } = (n ?? {}) as { kind?: TerminalNotice; steps?: unknown };
					return kind !== undefined && NOTICES.includes(kind) && typeof steps === "number";
				}) &&
				optional(e.shell, (v) => v === true) &&
				e.stepping === undefined,
		)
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

/** Writes a localStorage value; false when refused. A refused or full storage is ignored: the app works, nothing is kept. */
function write(key: string, value: string) {
	try {
		localStorage.setItem(key, value);
		return true;
	} catch {
		// storage is a convenience, not the source of truth
		return false;
	}
}

/** Removes a localStorage value; a refused storage is ignored. */
function remove(key: string) {
	try {
		localStorage.removeItem(key);
	} catch {
		// nothing kept, nothing to remove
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
export const saveFiles = (files: SedFile[]) => void write(KEYS.files, JSON.stringify(files));

/** The command saved by saveCommand; "" when none is. */
export const loadCommand = () => read(KEYS.command) ?? "";

/** Saves the command the share link runs. */
export const saveCommand = (command: string) => void write(KEYS.command, command);

/** The terminal log saved by saveLog: "tooLarge" when it was left out; [] when none is saved or it is not valid. */
export function loadLog(): TerminalEntry[] | "tooLarge" {
	try {
		const log: unknown = JSON.parse(read(KEYS.log) ?? "[]");
		return log === "tooLarge" || isLog(log) ? log : [];
	} catch {
		return [];
	}
}

/**
 * Saves the terminal entries the share link shows before its command runs. A log over LINK_LIMIT_MB (it could never
 * go into a link) is kept only as "tooLarge", so it does not crowd the tabs out of localStorage; a log storage refuses
 * removes the older one, so the link never carries a stale log.
 */
export function saveLog(log: TerminalEntry[]) {
	const text = JSON.stringify(log);
	if (!write(KEYS.log, text.length > LINK_LIMIT ? '"tooLarge"' : text)) remove(KEYS.log);
}

/** The UI language saved by saveLang, unchecked; null when none is. */
export const loadLang = () => read(KEYS.lang);

/** Saves the UI language chosen in the navbar. */
export const saveLang = (lang: string) => void write(KEYS.lang, lang);

/** Saves the color scheme chosen in the navbar. */
export const saveScheme = (scheme: string) => void write(KEYS.scheme, scheme);

/** Whether the tour was started or turned down before, so it is not offered again. */
export const loadTourSeen = () => read(KEYS.tour) !== null;

/** Remembers that the tour was started or turned down. */
export const saveTourSeen = () => void write(KEYS.tour, "seen");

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
 * and terminal log and runs the command; null when the data passes LINK_LIMIT_MB. The data goes into the hash, so it
 * never reaches a server: { command, files: [name, text, …], log } as JSON, deflate-raw, base64url. Older links hold
 * [command, name, text, …]; readShareLink reads both.
 */
export async function shareLink({ command, files, log }: DebuggerState, appUrl: string): Promise<string | null> {
	const data = await pack(JSON.stringify({ command, files: files.flatMap((f) => [f.name, f.text]), log }));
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
		const data: unknown = JSON.parse(text);
		// the older format: [command, name, text, …]
		const {
			command,
			files: flat,
			log,
		} = Array.isArray(data)
			? { command: data[0], files: data.slice(1), log: undefined }
			: ((data ?? {}) as { command?: unknown; files?: unknown; log?: unknown });
		if (typeof command !== "string" || !Array.isArray(flat) || flat.length % 2) return null;
		const files = Array.from({ length: flat.length / 2 }, (_, i) => ({ name: flat[2 * i], text: flat[2 * i + 1] }));
		if (!isFiles(files) || !optional(log, isLog)) return null;
		return log === undefined ? { command, files } : { command, files, log: log as TerminalEntry[] };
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
