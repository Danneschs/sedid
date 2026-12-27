import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	LINK_LIMIT_MB,
	hashSearch,
	isPuzzleLink,
	isShareLink,
	loadCommand,
	loadFiles,
	loadLang,
	loadLog,
	loadTourSeen,
	openShareLink,
	readPuzzleLink,
	readShareLink,
	puzzleLink,
	saveCommand,
	saveFiles,
	saveLang,
	saveLog,
	saveTourSeen,
	shareLink,
	sharedLink,
} from "../src/shared/session";
import type { DebuggerState } from "../src/routes";

const files = [
	{ name: "vstup.txt", text: "kočka leží na okně\n" },
	{ name: "b.txt", text: "" },
];

describe("localStorage", () => {
	const store = new Map<string, string>();
	beforeEach(() => {
		store.clear();
		vi.stubGlobal("localStorage", {
			getItem: (key: string) => store.get(key) ?? null,
			setItem: (key: string, value: string) => store.set(key, value),
		});
	});
	afterEach(() => vi.unstubAllGlobals());

	it("remembers that the tour was started or turned down", () => {
		expect(loadTourSeen()).toBe(false);
		saveTourSeen();
		expect(loadTourSeen()).toBe(true);
	});

	it("gives back the saved tabs and command; null and empty when nothing is saved", () => {
		expect(loadFiles()).toBe(null);
		expect(loadCommand()).toBe("");
		saveFiles(files);
		saveCommand("sed -n p vstup.txt");
		expect(loadFiles()).toEqual(files);
		expect(loadCommand()).toBe("sed -n p vstup.txt");
	});
	it("gives back the saved language; null when none is", () => {
		expect(loadLang()).toBe(null);
		saveLang("en");
		expect(loadLang()).toBe("en");
	});
	it("refuses broken JSON and lists the tabs would not allow", () => {
		for (const bad of [
			"{broken",
			'[{"name":1}]',
			'[{"name":"a/b","text":""}]',
			'[{"name":"a","text":""},{"name":"a","text":""}]',
		]) {
			store.set("sed-id:files", bad);
			expect(loadFiles()).toBe(null);
		}
	});
	it("gives back the saved terminal log; empty when none is saved or it is not a valid log", () => {
		expect(loadLog()).toEqual([]);
		const log = [{ command: "sed p vstup.txt", output: "a\na\n" }];
		saveLog(log);
		expect(loadLog()).toEqual(log);
		store.set("sed-id:log", "{broken");
		expect(loadLog()).toEqual([]);
		store.set("sed-id:log", '[{"command":"a"}]');
		expect(loadLog()).toEqual([]);
	});
	it("keeps no log too large for a link, only a mark that it was left out", () => {
		saveLog([{ command: "sed p", output: "a".repeat(LINK_LIMIT_MB * 1024 * 1024) }]);
		expect(store.get("sed-id:log")!.length).toBeLessThan(100);
		expect(loadLog()).toBe("tooLarge");
	});
	it("drops the saved log when a newer one does not fit in storage, so no stale log is shared", () => {
		saveLog([{ command: "sed p", output: "a\n" }]);
		vi.stubGlobal("localStorage", {
			getItem: (key: string) => store.get(key) ?? null,
			setItem: () => {
				throw new Error("QuotaExceededError");
			},
			removeItem: (key: string) => store.delete(key),
		});
		saveLog([{ command: "sed p", output: "b\n" }]);
		expect(loadLog()).toEqual([]);
	});
	it("ignores a browser that refuses storage", () => {
		const refuse = () => {
			throw new Error("SecurityError");
		};
		vi.stubGlobal("localStorage", { getItem: refuse, setItem: refuse });
		expect(loadFiles()).toBe(null);
		expect(loadCommand()).toBe("");
		expect(loadLang()).toBe(null);
		expect(() => saveFiles(files)).not.toThrow();
		expect(() => saveLang("en")).not.toThrow();
	});
});

describe("share link", () => {
	const state = { command: "sed 's/kočka/pes/' vstup.txt", files };
	const searchOf = async (s: DebuggerState) => hashSearch(new URL((await shareLink(s, "https://x.cz/"))!).hash);

	it("opens the debugger and carries the tabs and command, Czech letters included", async () => {
		const link = (await shareLink(state, "https://example.org/~a/sedid/"))!;
		expect(link).toMatch(/^https:\/\/example\.org\/~a\/sedid\/#\/debugger\?s=[\w-]+$/);
		const search = hashSearch(new URL(link).hash);
		expect(isShareLink(search)).toBe(true);
		expect(await readShareLink(search)).toEqual(state);
	});
	it("is compressed: repeated lines take less room than the text itself", async () => {
		const text = "kočka leží na okně\n".repeat(40);
		const search = await searchOf({ command: "sed p a.txt", files: [{ name: "a.txt", text }] });
		expect(search.length).toBeLessThan(text.length / 4);
	});
	it("gives null for other queries, broken data and lists the tabs would not allow", async () => {
		expect(await readShareLink("")).toBe(null);
		expect(await readShareLink("?lekce")).toBe(null);
		expect(await readShareLink("?s=!!!")).toBe(null);
		expect(await readShareLink("?s=bm90IGRlZmxhdGU")).toBe(null);
		expect(await readShareLink(await searchOf({ ...state, files: [{ name: "a/b", text: "" }] }))).toBe(null);
		expect(await readShareLink(await searchOf({ ...state, files: [files[0], files[0]] }))).toBe(null);
	});
	it("refuses data over the limit: no link to build, tooLarge when a crafted link would unpack past it", async () => {
		const big = "a".repeat(LINK_LIMIT_MB * 1024 * 1024);
		expect(await shareLink({ command: "", files: [{ name: "a.txt", text: big }] }, "https://x.cz")).toBe(null);
		// a few kB of deflate that unpack to over the limit, as shareLink would never build
		const json = new TextEncoder().encode(JSON.stringify(["", "a.txt", big]));
		const stream = new Blob([json]).stream().pipeThrough(new CompressionStream("deflate-raw"));
		let bytes = "";
		for (const b of new Uint8Array(await new Response(stream).arrayBuffer())) bytes += String.fromCharCode(b);
		const search = "?s=" + btoa(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
		expect(search.length).toBeLessThan(5000);
		expect(await readShareLink(search)).toBe("tooLarge");
		await openShareLink(search);
		expect(sharedLink(search)).toBe("tooLarge");
	});
	it("hands the link decoded at startup to the first render, only for its own query", async () => {
		const search = await searchOf(state);
		await openShareLink(search);
		expect(sharedLink(search)).toEqual(state);
		expect(sharedLink("")).toBe(null);
		await openShareLink("");
		expect(sharedLink(search)).toBe(null);
	});
	it("carries the terminal log; a link without one has no log key", async () => {
		const log = [
			{ command: "sed p vstup.txt", output: "a\na\n" },
			{ command: "ls", output: "", refusal: "notSed" as const },
			{ command: "sed -n p", output: "", notice: { kind: "noInput" as const, steps: 0 }, shell: true as const },
			{ command: "sed x", output: "", error: "sed: chyba\n", failed: "crash" },
		];
		expect(await readShareLink(await searchOf({ ...state, log }))).toEqual({ ...state, log });
		expect(await readShareLink(await searchOf(state))).toEqual(state);
	});
	it("opens a link of the older format, a list without a log", async () => {
		const link = (await puzzleLink(JSON.stringify(["sed p", "vstup.txt", "x"]), "https://x.cz/"))!;
		const search = hashSearch(new URL(link).hash).replace("?p=", "?s=");
		expect(await readShareLink(search)).toEqual({ command: "sed p", files: [{ name: "vstup.txt", text: "x" }] });
	});
	it("gives null for a log the terminal could not show", async () => {
		for (const log of [
			[{ command: "a", output: "", refusal: "x" }],
			[{ command: "a", output: "", notice: { kind: "x", steps: 1 } }],
			[{ command: "a", output: "", notice: { kind: "limit", steps: "1" } }],
			[{ command: "a" }],
			[{ command: "a", output: "", stepping: { step: 1, total: 1 } }],
			[{ command: "a", output: "", shell: "yes" }],
			"log",
		])
			expect(await readShareLink(await searchOf({ ...state, log } as never))).toBe(null);
	});
	it("reads the route query from a page hash as HashRouter does", () => {
		expect(hashSearch("#/debugger?s=abc")).toBe("?s=abc");
		expect(hashSearch("#/guide/prirucka/prikazy?s=abc#cmd-s")).toBe("?s=abc");
		expect(hashSearch("#/guide/prirucka/prikazy#cmd-s")).toBe("");
		expect(hashSearch("")).toBe("");
	});
});

describe("puzzle link", () => {
	it("opens the debugger with the puzzle over it and carries the command, Czech letters included", async () => {
		const link = (await puzzleLink("sed -n 's/č/ř/;p'", "https://x.cz/"))!;
		expect(link).toMatch(/^https:\/\/x\.cz\/#\/debugger\?p=[\w-]+$/);
		expect(isPuzzleLink(link.slice(link.indexOf("?")))).toBe(true);
		expect(isPuzzleLink("?s=abc")).toBe(false);
		expect(await readPuzzleLink(hashSearch(new URL(link).hash))).toBe("sed -n 's/č/ř/;p'");
	});

	it("gives null for other queries and broken data", async () => {
		expect(await readPuzzleLink("")).toBe(null);
		expect(
			await readPuzzleLink(
				hashSearch(new URL((await shareLink({ command: "p", files: [] }, "https://x.cz/"))!).hash),
			),
		).toBe(null);
		expect(await readPuzzleLink("?p=!!!")).toBe(null);
	});
});
