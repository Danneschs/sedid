import { useEffect, useState } from "react";
import { record } from "../shared/sed/record";
import { frames, type PlayerData } from "./frames";
import type { Example } from "./types";

/** Time one frame stays on screen while playing, in ms. */
export const STEP_MS = 1200;

/**
 * Runs a lesson example once through real sed (its input as `fileName`) and holds the player's position and playback.
 * Nothing plays until the reader starts it (toggle); prev/next/first pause playback.
 */
export function useExample(example: Example, fileName: string) {
	const [data, setData] = useState<PlayerData | null>(null);
	const [failed, setFailed] = useState(false);
	const [frame, setFrame] = useState(0);
	const [playing, setPlaying] = useState(false);
	const last = data ? data.frames.length - 1 : 0;

	useEffect(() => {
		let live = true;
		record(example.command, [{ name: fileName, text: example.input }]).then(
			(r) => {
				if (!live) return;
				if ("refusal" in r || !r.recording || r.recording.steps.length === 0) setFailed(true);
				else setData(frames(r.recording));
			},
			// sed-wasm did not load or sed crashed
			() => live && setFailed(true),
		);
		return () => {
			live = false;
		};
	}, [example.command, example.input, fileName]);

	useEffect(() => {
		if (!playing || !data) return;
		const timer = setTimeout(() => {
			setFrame(Math.min(frame + 1, last));
			if (frame + 1 >= last) setPlaying(false);
		}, STEP_MS);
		return () => clearTimeout(timer);
	}, [playing, data, frame, last]);

	return {
		data,
		failed,
		frame,
		playing,
		first() {
			setPlaying(false);
			setFrame(0);
		},
		prev() {
			setPlaying(false);
			setFrame((f) => Math.max(f - 1, 0));
		},
		next() {
			setPlaying(false);
			setFrame((f) => Math.min(f + 1, last));
		},
		toggle() {
			if (playing) return setPlaying(false);
			if (frame === last) setFrame(0);
			setPlaying(true);
		},
	};
}
