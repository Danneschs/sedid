import { useEffect, useEffectEvent, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { routes, type DebuggerState } from "../routes";
import { useTexts } from "../shared/lang";
import { loadTourSeen, saveTourSeen } from "../shared/session";
import { linkedTour, stopsOf, type Scene, type Stop, type TourScope } from "./stops";

/** A running tour: its stops, the current one and the path (with its anchor) it was started from. */
type Running = { stops: Stop[]; index: number; from: string };

/**
 * State of the app tour: which stop is shown, and the page or modal each stop needs. The debugger runs the tour's own
 * example and saves nothing, so the user's tabs are still there when the tour ends.
 */
export function useTour({
	openPuzzle,
	closeModals,
	onEnd,
}: {
	openPuzzle: (command: string) => void;
	closeModals: () => void;
	/** The tour ended or was left. */
	onEnd: () => void;
}) {
	const [running, setRunning] = useState<Running | null>(null);
	const { pathname, search, hash } = useLocation();
	/** The tour offers itself on the first visit; not over what a share or puzzle link opens. */
	const [offered, setOffered] = useState(() => !loadTourSeen() && !search);
	/** Goes up when a tour that used the debugger ends; as the key of the page it brings the user's own tabs back. */
	const [ended, setEnded] = useState(0);
	/** The last stop was passed (not skipped): the fireworks run until they call `celebrated`. */
	const [finished, setFinished] = useState(false);
	const navigate = useNavigate();
	const t = useTexts();

	/** Puts the page or modal of a scene on the screen. The history gets no entries, so Back leaves the tour's pages out. */
	function enter(scene: Scene) {
		if (scene === "puzzle") return openPuzzle(t.tour.command);
		closeModals();
		if (scene === "lesson") return void navigate(routes.lesson(1), { replace: true });
		if (scene === "reference") return void navigate(routes.topic("prikazy"), { replace: true });
		void navigate(routes.debugger, {
			replace: true,
			state: {
				command: scene === "run" ? t.tour.command : "",
				files: t.startFiles,
				tour: true,
			} satisfies DebuggerState,
		});
	}

	/** Stops offering the tour, on this and the next visits. */
	function dismiss() {
		setOffered(false);
		saveTourSeen();
	}

	/** Takes the tour off the screen; the page stays where it is. */
	function leave() {
		if (!running) return;
		setRunning(null);
		// the puzzle's tour leaves the debugger under it alone, with the run the user may be stepping through
		if (running.stops.some((stop) => stop.scene === "debugger")) setEnded(ended + 1);
		closeModals();
		onEnd();
	}

	/** Ends the tour and returns to the page it was started from. */
	function end() {
		if (!running) return;
		leave();
		void navigate(running.from, { replace: true });
	}

	function start(scope: TourScope) {
		dismiss();
		setFinished(false);
		const stops = stopsOf(scope);
		setRunning({ stops, index: 0, from: pathname + hash });
		enter(stops[0].scene);
	}

	// Back, Forward or an address typed in the tour put another page under it, so it leaves. The tour's own navigation
	// uses the History API, which fires no popstate. One listener for the whole tour: the router renders the new page
	// before this listener's turn, and one replaced by that render would never be called.
	const touring = running !== null;
	const onPopState = useEffectEvent(leave);
	useEffect(() => {
		if (!touring) return;
		const listener = () => onPopState();
		window.addEventListener("popstate", listener);
		return () => window.removeEventListener("popstate", listener);
	}, [touring]);

	// A tour link (?tour) starts the tour; the query goes, so a reload does not start it again. No dependencies: the
	// timer always calls the latest start, and a render without the query sets none.
	const linked = linkedTour(search);
	useEffect(() => {
		if (!linked || running) return;
		const timer = setTimeout(() => {
			void navigate(pathname, { replace: true });
			start(linked);
		});
		return () => clearTimeout(timer);
	});

	return {
		running,
		offered: offered && !running,
		ended,
		finished,
		celebrated: () => setFinished(false),
		dismiss,
		end,
		start,
		/** Moves to stop `index`; past the last one the tour ends. */
		go(index: number) {
			if (!running) return;
			const next = running.stops[index];
			if (!next) {
				setFinished(true);
				return end();
			}
			if (next.scene !== running.stops[running.index].scene) enter(next.scene);
			setRunning({ ...running, index });
		},
	};
}
