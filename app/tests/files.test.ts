import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { loadFiles, mergeFiles, nameError, newFileName, saveFiles } from "../src/debugger/files";

const files = [
	{ name: "a.txt", text: "" },
	{ name: "soubor1.txt", text: "" },
];

describe("nameError", () => {
	it("accepts a free name and the file's own name", () => {
		expect(nameError(files, "a.txt", "c.txt")).toBe(null);
		expect(nameError(files, "a.txt", "a.txt")).toBe(null);
	});
	it("refuses blank, paths and taken names", () => {
		expect(nameError(files, "a.txt", " ")).toBe("empty");
		expect(nameError(files, "a.txt", "x/y")).toBe("slash");
		expect(nameError(files, "a.txt", "..")).toBe("slash");
		expect(nameError(files, "a.txt", "soubor1.txt")).toBe("taken");
	});
});

describe("newFileName", () => {
	it("takes the first free number", () => {
		expect(newFileName([])).toBe("soubor1.txt");
		expect(newFileName(files)).toBe("soubor2.txt");
	});
});

describe("mergeFiles", () => {
	it("takes what sed changed or created, keeps tab order and edits made meanwhile", () => {
		const before = [
			{ name: "b.txt", text: "B\n" },
			{ name: "a.txt", text: "A\n" },
		];
		const tabs = [before[0], { name: "a.txt", text: "edited\n" }];
		// after = /work sorted by name: a.txt unchanged by sed, b.txt changed (-i), c.txt new (w)
		const after = [
			{ name: "a.txt", text: "A\n" },
			{ name: "b.txt", text: "b\n" },
			{ name: "c.txt", text: "C\n" },
		];
		expect(mergeFiles(tabs, before, after)).toEqual([
			{ name: "b.txt", text: "b\n" },
			{ name: "a.txt", text: "edited\n" },
			{ name: "c.txt", text: "C\n" },
		]);
	});
});

describe("loadFiles / saveFiles", () => {
	const store = new Map<string, string>();
	beforeEach(() => {
		store.clear();
		vi.stubGlobal("localStorage", {
			getItem: (key: string) => store.get(key) ?? null,
			setItem: (key: string, value: string) => store.set(key, value),
		});
	});
	afterEach(() => vi.unstubAllGlobals());

	it("gives back the saved tabs; null when none are saved or the data is not a file list", () => {
		expect(loadFiles()).toBe(null);
		saveFiles(files);
		expect(loadFiles()).toEqual(files);
		store.set("sed-id:files", "{broken");
		expect(loadFiles()).toBe(null);
		store.set("sed-id:files", '[{"name":1}]');
		expect(loadFiles()).toBe(null);
	});
	it("ignores a browser that refuses storage", () => {
		const refuse = () => {
			throw new Error("SecurityError");
		};
		vi.stubGlobal("localStorage", { getItem: refuse, setItem: refuse });
		expect(loadFiles()).toBe(null);
		expect(() => saveFiles(files)).not.toThrow();
	});
});
