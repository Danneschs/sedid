import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { transition } from "../src/shared/viewTransition";

describe("transition", () => {
	/** Resolves `finished` of each started transition, in start order. */
	let finish: (() => void)[];
	const root = { dataset: {} as Record<string, string> };

	beforeEach(() => {
		finish = [];
		root.dataset = {};
		vi.stubGlobal("matchMedia", () => ({ matches: false }));
		vi.stubGlobal("document", {
			documentElement: root,
			startViewTransition: (update: () => void) => {
				update();
				let done = () => {};
				const finished = new Promise<void>((resolve) => (done = resolve));
				finish.push(done);
				return { finished };
			},
		});
	});
	afterEach(() => vi.unstubAllGlobals());

	it("names the kind on <html> while it runs, then removes it", async () => {
		transition("page", () => {});
		expect(root.dataset.transition).toBe("page");
		finish[0]();
		await Promise.resolve();
		await Promise.resolve();
		expect(root.dataset.transition).toBeUndefined();
	});

	it("keeps the kind of a newer transition when an older one ends (a double click on a tab)", async () => {
		transition("page", () => {});
		transition("page", () => {});
		// the browser skips the first one when the second starts: it ends while the second still runs
		finish[0]();
		await Promise.resolve();
		await Promise.resolve();
		expect(root.dataset.transition).toBe("page");
		finish[1]();
		await Promise.resolve();
		await Promise.resolve();
		expect(root.dataset.transition).toBeUndefined();
	});

	it("runs the update at once with reduced motion, without a kind", () => {
		vi.stubGlobal("matchMedia", () => ({ matches: true }));
		const update = vi.fn();
		expect(transition("page", update)).toBe(null);
		expect(update).toHaveBeenCalledOnce();
		expect(root.dataset.transition).toBeUndefined();
	});
});
