import { useEffect, useState } from "react";
import { runSed } from "../shared/sed/runSed";
import type { PuzzleOptions } from "./sedCommand";

/** Wait after the last change before a check, so dragging blocks does not start a sed run per event. */
const CHECK_DELAY_MS = 300;

/**
 * sed's error for a script it refuses, or null for a valid (or empty) one. sed is run without input, so it only
 * parses the script: no line runs and e or w do nothing outside the throwaway sed instance.
 */
export async function checkScript(script: string, options?: PuzzleOptions): Promise<string | null> {
	if (!script) return null;
	// shortcut: sed runs on the main thread, so a pathological regex (nested \{200\}) freezes the page ~2 s per check; move to a worker if users hit it.
	// -E changes how sed reads the regexes (\1 needs a group in ( ), not \( \)), so it is passed on.
	const { status, stderr } = await runSed([...(options?.extended ? ["-E"] : []), script], []);
	return status === 0 ? null : stderr.trim() || null;
}

/**
 * sed's error for the script, checked CHECK_DELAY_MS after it last changed; null while it is valid. The last error
 * stays until the next check answers (an empty script has none at once), and an answer for an older script is dropped.
 */
export function useScriptCheck(script: string, options?: PuzzleOptions) {
	const extended = options?.extended ?? false;
	const [error, setError] = useState<string | null>(null);
	useEffect(() => {
		let current = true;
		const timer = setTimeout(() => {
			checkScript(script, { quiet: false, extended }).then(
				(message) => current && setError(message),
				// Without sed (its code failed to load) there is nothing to say about the script.
				() => current && setError(null),
			);
		}, CHECK_DELAY_MS);
		return () => {
			current = false;
			clearTimeout(timer);
		};
	}, [script, extended]);
	// An empty script (all blocks removed, the modal reopened) has nothing to refuse, even before the check answers.
	return script ? error : null;
}
