import { useEffect } from "react";
import type { Run, ViewProps } from "../state/types";

/** Where stepping can go. Shared by the toolbar (disabled buttons) and the keyboard shortcuts. */
export function stepping(run: Run | null) {
	return {
		atStart: !run || run.current.step <= 1,
		atEnd: !run || run.current.step >= run.total,
	};
}

/** Window keyboard shortcuts: F10 step, Shift+F10 back, F5 run to breakpoint, F9 breakpoint, Ctrl+Enter run. */
export function useShortcuts({ state, actions }: ViewProps) {
	useEffect(() => {
		function onKey(e: KeyboardEvent) {
			// In an open modal (puzzle, About, …) only its own keys apply; Esc is handled by <dialog>.
			// Checked in the DOM because the modals live outside the debugger.
			if (document.querySelector("dialog[open]")) return;
			const { atStart, atEnd } = stepping(state.run);
			const line = state.run?.current.programLine;

			// [matches the key press, action, allowed right now]
			const bindings: [boolean, () => void, boolean][] = [
				[e.key === "Enter" && (e.ctrlKey || e.metaKey), actions.run, true],
				[e.key === "F10" && e.shiftKey, actions.stepBack, !atStart],
				[e.key === "F10" && !e.shiftKey, actions.step, !atEnd],
				[e.key === "F5", actions.runToBreakpoint, !atEnd],
				[e.key === "F9", () => line && actions.toggleBreakpoint(line), line !== undefined],
			];
			const hit = bindings.find(([matches]) => matches);
			if (!hit) return;
			// F5 would otherwise reload the page, F10 opens a menu in some browsers
			e.preventDefault();
			if (hit[2]) hit[1]();
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [state, actions]);
}
