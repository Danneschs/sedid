import { describe, expect, it } from "vitest";
import { formatFlags, menuOptions, parseFlags } from "../src/puzzle/fieldMenus";

describe("parseFlags", () => {
	it("keeps known flags, folds I and M into i and m, and joins the digits", () => {
		expect(parseFlags("gI2x")).toEqual({ flags: ["g", "i"], nth: "2" });
	});

	it("drops the zero occurrence sed rejects", () => {
		expect(parseFlags("0p")).toEqual({ flags: ["p"], nth: "" });
	});
});

describe("formatFlags", () => {
	it("writes the flags once, in a fixed order, then the occurrence without leading zeros", () => {
		expect(formatFlags(["p", "g", "p"], "02")).toBe("gp2");
		expect(formatFlags([], "0")).toBe("");
		expect(formatFlags(parseFlags("Mge3").flags, "3")).toBe("gme3");
	});

	it("writes e before p, so the line is printed after the command ran (as the sed manual advises)", () => {
		expect(formatFlags(["p", "e"], "")).toBe("ep");
	});
});

describe("menuOptions", () => {
	it("lists each non-empty value once", () => {
		expect(menuOptions(["a", "b", "a", ""], "")).toEqual([
			["a", "a"],
			["b", "b"],
		]);
	});

	it("keeps the current value when it is gone from the list", () => {
		expect(menuOptions(["a"], "gone")).toEqual([
			["a", "a"],
			["gone", "gone"],
		]);
	});
});
