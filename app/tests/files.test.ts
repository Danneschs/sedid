import { describe, expect, it } from "vitest";
import { mergeFiles, nameError, newFileName, readFiles } from "../src/debugger/files";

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

describe("readFiles", () => {
	it("reads files as text up to the limit and refuses larger and unreadable ones", async () => {
		const unreadable = new File(["x"], "bad.txt");
		unreadable.text = () => Promise.reject(new Error("denied"));
		const list = [
			new File(["ahoj\n"], "a.txt"),
			new File(["123456789"], "big.txt"),
			unreadable,
			new File(["tooLarge"], "code.txt"),
		];
		expect(await readFiles(list, 8)).toEqual({
			// exactly at the limit is fine, and a text that looks like a refusal code is still a text
			files: [
				{ name: "a.txt", text: "ahoj\n" },
				{ name: "code.txt", text: "tooLarge" },
			],
			refused: [
				{ name: "big.txt", refusal: "tooLarge" },
				{ name: "bad.txt", refusal: "unreadable" },
			],
		});
	});
});
