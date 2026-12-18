import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	LINK_LIMIT_MB,
	isShareLink,
	loadCommand,
	loadFiles,
	loadLang,
	openShareLink,
	readShareLink,
	saveCommand,
	saveFiles,
	saveLang,
	shareLink,
	sharedLink,
} from "../src/shared/session";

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
	const hashOf = async (s: typeof state) => new URL((await shareLink(s, "https://x.cz"))!).hash;

	it("opens the debugger and carries the tabs and command, Czech letters included", async () => {
		const link = (await shareLink(state, "https://example.org"))!;
		expect(link).toMatch(/^https:\/\/example\.org\/debugger#s=[\w-]+$/);
		expect(isShareLink(new URL(link).hash)).toBe(true);
		expect(await readShareLink(new URL(link).hash)).toEqual(state);
	});
	it("is compressed: repeated lines take less room than the text itself", async () => {
		const text = "kočka leží na okně\n".repeat(40);
		const hash = await hashOf({ command: "sed p a.txt", files: [{ name: "a.txt", text }] });
		expect(hash.length).toBeLessThan(text.length / 4);
	});
	it("gives null for other hashes, broken data and lists the tabs would not allow", async () => {
		expect(await readShareLink("")).toBe(null);
		expect(await readShareLink("#lekce")).toBe(null);
		expect(await readShareLink("#s=!!!")).toBe(null);
		expect(await readShareLink("#s=bm90IGRlZmxhdGU")).toBe(null);
		expect(await readShareLink(await hashOf({ ...state, files: [{ name: "a/b", text: "" }] }))).toBe(null);
		expect(await readShareLink(await hashOf({ ...state, files: [files[0], files[0]] }))).toBe(null);
	});
	it("refuses data over the limit: no link to build, tooLarge when a crafted link would unpack past it", async () => {
		const big = "a".repeat(LINK_LIMIT_MB * 1024 * 1024);
		expect(await shareLink({ command: "", files: [{ name: "a.txt", text: big }] }, "https://x.cz")).toBe(null);
		// a few kB of deflate that unpack to over the limit, as shareLink would never build
		const json = new TextEncoder().encode(JSON.stringify(["", "a.txt", big]));
		const stream = new Blob([json]).stream().pipeThrough(new CompressionStream("deflate-raw"));
		let bytes = "";
		for (const b of new Uint8Array(await new Response(stream).arrayBuffer())) bytes += String.fromCharCode(b);
		const hash = "#s=" + btoa(bytes).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
		expect(hash.length).toBeLessThan(5000);
		expect(await readShareLink(hash)).toBe("tooLarge");
		await openShareLink(hash);
		expect(sharedLink(hash)).toBe("tooLarge");
	});
	it("hands the link decoded at startup to the first render, only for its own hash", async () => {
		const hash = await hashOf(state);
		await openShareLink(hash);
		expect(sharedLink(hash)).toEqual(state);
		expect(sharedLink("")).toBe(null);
		await openShareLink("");
		expect(sharedLink(hash)).toBe(null);
	});
});
