import { demoInput, demoRun, demoScript } from "./demo";
import { emptyState } from "./initial";
import { recipes } from "./recipes";
import type { DebuggerState } from "./types";

/** Sample state for the catalog: demo run stopped at step 6. */
export const sampleState: DebuggerState = {
	...emptyState,
	script: demoScript,
	input: demoInput,
	breakpoints: [3],
	run: demoRun(6),
	notices: [{ id: "stale", code: "stale" }],
	recipes,
};
