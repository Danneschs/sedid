import { describe, expect, it } from "vitest";
import { checkScript } from "../src/puzzle/scriptCheck";

describe("checkScript", () => {
	it("accepts an empty and a valid script", async () => {
		expect(await checkScript("")).toBeNull();
		expect(await checkScript("2,4{s/a/b/g;p};$a konec\n:x;b x")).toBeNull();
	});

	it("gives sed's message for a script sed refuses", async () => {
		expect(await checkScript("s/\\(a/b/")).toMatch(/Unmatched \( or \\\(/);
		expect(await checkScript("b nikde")).toMatch(/can't find label for jump to `nikde'/);
		expect(await checkScript("y/ab/c/")).toMatch(/different lengths/);
	});

	it("does not run the script: e and w do nothing without input", async () => {
		expect(await checkScript("e echo hi\nw out.txt")).toBeNull();
	});
});
