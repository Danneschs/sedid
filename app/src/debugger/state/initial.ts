import type { DebuggerActions, DebuggerState } from "./types";

/** State after opening the app: nothing typed, nothing run. */
export const emptyState: DebuggerState = {
	script: "",
	input: "",
	scriptMode: "text",
	inputMode: "text",
	outputMode: "toStep",
	options: {
		flags: { n: false, E: false, s: false, z: false, posix: false, i: false, sandbox: true },
		encoding: "utf8",
	},
	speed: "medium",
	playing: false,
	breakpoints: [],
	run: null,
	scriptError: null,
	notices: [],
	layout: {
		columns: [["script", "input"], ["debugger"], ["steps"]],
		widths: [1.1, 1.4, 0.75],
		heights: { script: 1, input: 1, debugger: 1, steps: 1 },
		collapsed: { script: false, input: false, debugger: false, steps: false },
	},
	optionsCollapsed: false,
	recipes: [],
	library: [],
	files: [],
};

const noop = () => {};

/** Actions that do nothing yet. The logic replaces them later, the UI does not change. */
export const noopActions: DebuggerActions = {
	run: noop,
	restart: noop,
	stepBack: noop,
	step: noop,
	skipCycle: noop,
	runToBreakpoint: noop,
	togglePlay: noop,
	setSpeed: noop,
	jumpToStep: noop,
	toggleBreakpoint: noop,
	setScript: noop,
	setInput: noop,
	setScriptMode: noop,
	setInputMode: noop,
	setOption: noop,
	setEncoding: noop,
	insertRecipe: noop,
	saveScript: noop,
	loadScript: noop,
	removeScript: noop,
	addFiles: noop,
	removeFile: noop,
	setOutputMode: noop,
	saveOutput: noop,
	downloadOutput: noop,
	toggleZone: noop,
	moveZone: noop,
	resizeColumns: noop,
	resizeZones: noop,
	toggleOptions: noop,
	dismissNotice: noop,
};
