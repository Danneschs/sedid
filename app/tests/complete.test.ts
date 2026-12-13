import { describe, expect, it } from "vitest";
import { complete } from "../src/debugger/complete";

const names = ["vstup.txt", "vystup.txt", "soubor1.txt"];

describe("complete", () => {
	it("completes the first word to sed", () => {
		expect(complete("s", names)).toBe("sed ");
		expect(complete("  se", names)).toBe("  sed ");
	});
	it("completes a file name and adds a space", () => {
		expect(complete("sed p vs", names)).toBe("sed p vstup.txt ");
		expect(complete("sed p ", ["vstup.txt"])).toBe("sed p vstup.txt ");
	});
	it("completes several matches to their common start", () => {
		expect(complete("sed p v", ["vstup.txt", "vstup2.txt"])).toBe("sed p vstup");
	});
	it("returns null when there is nothing to add", () => {
		expect(complete("sed p x", names)).toBeNull();
		expect(complete("sed p v", ["vstup.txt", "vystup.txt"])).toBeNull();
		expect(complete("sed 's/a", names)).toBeNull();
	});
});
