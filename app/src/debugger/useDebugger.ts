import { useEffect, useRef, useState } from "react";
import { record } from "../shared/sed/record";
import type { Recording, SedFile, StepState } from "../shared/sed/types";
import { complete } from "./complete";
import { mergeFiles, nameError, newFileName } from "./files";
import type { DebuggerView, TerminalEntry } from "./types";
import { steppingEntry, terminalEntry, toRun } from "./view";

/** Adds x to the list, or removes it when it is there. */
const toggle = (list: number[], x: number) => (list.includes(x) ? list.filter((y) => y !== x) : [...list, x]);

/** Commands that clear the terminal instead of going to sed, as in a shell. */
const CLEAR_COMMANDS = ["clear", "cls"];

/**
 * The debugger's state and logic: files, terminal and the run being stepped. DebuggerPage shows `view` and
 * passes the callbacks on to the components. `startCommand` (an example opened with the page) runs once on mount.
 */
export function useDebugger(initialFiles: SedFile[], startCommand?: string) {
	// --- Files ---
	const [files, setFiles] = useState(initialFiles);
	const [activeFile, setActiveFile] = useState(initialFiles[0]?.name ?? "");

	// --- Terminal ---
	const [prompt, setPrompt] = useState("");
	const [entries, setEntries] = useState<TerminalEntry[]>([]);
	const [history, setHistory] = useState<string[]>([]);
	/** How far back in history the prompt is; 0 = a new line. */
	const [back, setBack] = useState(0);
	const [busy, setBusy] = useState(false);

	// --- Stepping ---
	/** The run being stepped and the index of its terminal entry. */
	const [stepped, setStepped] = useState<{ recording: Recording; entry: number } | null>(null);
	/** Index into recording.steps. */
	const [step, setStep] = useState(0);
	const [breakpoints, setBreakpoints] = useState<number[]>([]);
	const [expanded, setExpanded] = useState<number[]>([]);
	const [playing, setPlaying] = useState(false);
	const [speed, setSpeed] = useState(3);

	const recording = stepped?.recording;
	const last = recording ? recording.steps.length - 1 : 0;
	const run = recording ? toRun(recording, step, breakpoints, expanded) : null;

	/** Empties the terminal. The run being stepped stays, its entry moves to the top. */
	function clearTerminal() {
		setEntries(stepped ? [entries[stepped.entry]] : []);
		if (stepped) setStepped({ ...stepped, entry: 0 });
	}

	/** Runs a command line through sed and adds its entry to the terminal; clear and cls clear it instead. */
	async function runCommand(command: string) {
		if (busy) return;
		setBack(0);
		if (command.trim() && history.at(-1) !== command) setHistory([...history, command]);
		if (CLEAR_COMMANDS.includes(command.trim())) return clearTerminal();
		setBusy(true);
		setPlaying(false);

		let entry: TerminalEntry;
		try {
			const result = await record(command, files);
			entry = terminalEntry(command, result);
			if ("sed" in result) {
				const { sed, recording: next } = result;
				if (!sed.tooLarge) setFiles((tabs) => mergeFiles(tabs, files, sed.files));
				// a run without steps has nothing to step through: the right side goes back to idle
				setStepped(next?.steps.length ? { recording: next, entry: entries.length } : null);
				setStep(0);
				setExpanded([]);
				// breakpoints point into the program, so another program drops them
				if (next?.program.join("\n") !== recording?.program.join("\n")) setBreakpoints([]);
			}
		} catch (error) {
			// sed-wasm did not load or sed crashed
			entry = { command, output: "", failed: error instanceof Error ? error.message : String(error) };
		}
		setEntries([...entries, entry]);
		setBusy(false);
	}

	// a ref, not state: StrictMode mounts twice in development and the command must run only once
	const started = useRef(false);
	useEffect(() => {
		if (!startCommand || started.current) return;
		started.current = true;
		void runCommand(startCommand);
	});

	/** Runs what is typed in the prompt. */
	function submit() {
		setPrompt("");
		return runCommand(prompt);
	}

	/** Moves to step index `to` (kept inside the run) and stops playback. */
	function go(to: number) {
		setPlaying(false);
		setStep(Math.max(0, Math.min(to, last)));
	}

	/** Index of the first step after the current one that passes `test`; the last step when none does. */
	function nextWhere(test: (s: StepState) => boolean) {
		const i = recording?.steps.findIndex((s, k) => k > step && test(s)) ?? -1;
		return i < 0 ? last : i;
	}

	/** Adds or removes the breakpoint on command `index` of the program. */
	const toggleBreakpoint = (index: number) => setBreakpoints(toggle(breakpoints, index));

	const controls = {
		/** The typed command, or the last one again when nothing is typed. */
		onRun: () => {
			if (prompt.trim()) submit();
			else if (history.length) runCommand(history[history.length - 1]);
		},
		onRestart: () => go(0),
		onStepBack: () => go(step - 1),
		onStep: () => go(step + 1),
		onSkipCycle: () => go(nextWhere((s) => s.cycle > (run?.current.cycle ?? 0))),
		onToBreakpoint: () => go(nextWhere((s) => s.command !== undefined && breakpoints.includes(s.command))),
		onTogglePlay: () => {
			if (!playing && step === last) setStep(0);
			setPlaying(!playing);
		},
		onSpeed: setSpeed,
		/** n counts from 1, like the slider and the step list. */
		onJump: (n: number) => go(n - 1),
	};

	// Playback: one step every 1/speed seconds, stops on the last step.
	useEffect(() => {
		if (!playing || step >= last) return;
		const timer = setTimeout(() => {
			setStep(step + 1);
			if (step + 1 === last) setPlaying(false);
		}, 1000 / speed);
		return () => clearTimeout(timer);
	}, [playing, step, last, speed]);

	// Shortcuts the toolbar and the program show. Enter in the terminal prevents the default, so Ctrl+Enter there runs only once.
	useEffect(() => {
		function onKey(e: KeyboardEvent) {
			if (e.defaultPrevented) return;
			if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) controls.onRun();
			else if (run && e.key === "F10") (e.shiftKey ? controls.onStepBack : controls.onStep)();
			else if (run && e.key === "F5") controls.onToBreakpoint();
			// F9 toggles the breakpoint on the current command; read and end-of-cycle steps have none
			else if (run?.current.command !== undefined && e.key === "F9") toggleBreakpoint(run.current.command);
			else return;
			e.preventDefault();
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	});

	const view: DebuggerView = {
		terminal: stepped
			? entries.map((e, i) => (i === stepped.entry ? steppingEntry(e, stepped.recording, step) : e))
			: entries,
		prompt,
		files,
		activeFile,
		speed,
		playing,
		busy,
		run,
	};

	return {
		view,
		controls,
		terminal: {
			onPromptChange: (text: string) => {
				setPrompt(text);
				setBack(0);
			},
			onSubmit: submit,
			onClear: clearTerminal,
			onComplete: () => {
				const next = complete(
					prompt,
					files.map((f) => f.name),
				);
				if (next !== null) setPrompt(next);
			},
			/** ↑ (-1) goes to older commands, ↓ (1) to newer ones and past the newest to an empty line. */
			onHistory: (direction: -1 | 1) => {
				const next = Math.max(0, Math.min(back - direction, history.length));
				if (next === back) return;
				setBack(next);
				setPrompt(next ? history[history.length - next] : "");
			},
		},
		files: {
			onSelect: setActiveFile,
			onChange: (name: string, text: string) =>
				setFiles((all) => all.map((f) => (f.name === name ? { ...f, text } : f))),
			onAdd: () => {
				const name = newFileName(files);
				setFiles([...files, { name, text: "" }]);
				setActiveFile(name);
			},
			onRemove: (name: string) => {
				const rest = files.filter((f) => f.name !== name);
				setFiles(rest);
				if (activeFile === name) setActiveFile(rest[0]?.name ?? "");
			},
			onRename: (name: string, next: string) => {
				const error = nameError(files, name, next);
				if (error) return error;
				setFiles(files.map((f) => (f.name === name ? { ...f, name: next } : f)));
				if (activeFile === name) setActiveFile(next);
				return null;
			},
		},
		onToggleBreakpoint: toggleBreakpoint,
		onToggleCycle: (cycle: number) => setExpanded(toggle(expanded, cycle)),
	};
}
