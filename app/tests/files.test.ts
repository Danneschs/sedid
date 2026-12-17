import { describe, expect, it } from "vitest";
import { mergeFiles, nameError, newFileName } from "../src/debugger/files";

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
