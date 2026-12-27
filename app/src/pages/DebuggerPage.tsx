import { useEffect, useRef, useState } from "react";
import { useLocation, useNavigate } from "react-router";
import { useTexts } from "../shared/lang";
import { ControlBar } from "../debugger/components/ControlBar";
import { FileTabs } from "../debugger/components/FileTabs";
import { OpenFilesDialog } from "../debugger/components/OpenFilesDialog";
import { Panel } from "../shared/components/ui/Panel";
import { Program } from "../debugger/components/Program";
import { StepCard } from "../debugger/components/StepCard";
import { Steps } from "../debugger/components/Steps";
import { Terminal } from "../debugger/components/Terminal";
import { useDebugger } from "../debugger/useDebugger";
import { routes, type DebuggerState } from "../routes";
import { LINK_LIMIT_MB, loadFiles, saveCommand, saveFiles, saveLog, sharedLink } from "../shared/session";
import type { TerminalEntry } from "../debugger/types";
import { shareLog } from "../debugger/view";
import { TOUR_STEP } from "../tour/stops";
import { useOpenPuzzle } from "../shared/openPuzzle";
import s from "./DebuggerPage.module.css";

/**
 * Debugger section, route /debugger (default): control bar on top, terminal and files on the left,
 * the current step, program and steps on the right. useDebugger holds the state and runs sed.
 * An example from the guide (router state) or a share link (#/debugger?s=…) opens its files and runs its command; otherwise
 * the tabs saved in localStorage open (the language's startFiles on the first visit). The tabs and the last command are saved,
 * except while the app tour shows its example here.
 */
export default function DebuggerPage() {
	// The puzzle is a modal over any page, so its example can come while the debugger is open: the example is read
	// only on mount, so a new location carrying one starts the debugger afresh. The location without state that
	// Debugger then navigates to keeps the key.
	const { key, state } = useLocation();
	const [exampleKey, setExampleKey] = useState(key);
	if (state && key !== exampleKey) setExampleKey(key);
	return <Debugger key={exampleKey} />;
}

/** The debugger itself; DebuggerPage remounts it for every example sent to it. */
function Debugger() {
	// an example from the guide or a share link replaces the saved files and runs at once
	const location = useLocation();
	const t = useTexts();
	const [link] = useState(() => sharedLink(location.search));
	// terminal and files: open on load, both collapse when a run starts, so the step and the program get the room
	const [left, setLeft] = useState({ terminal: false, files: false });
	const toggleLeft = (panel: "terminal" | "files") => setLeft((l) => ({ ...l, [panel]: !l[panel] }));
	const leftClass =
		left.terminal && left.files ? s.strip : left.terminal ? s.noTerminal : left.files ? s.noFiles : "";
	const [example] = useState(() => (location.state as DebuggerState | null) ?? (link === "tooLarge" ? null : link));
	/** The app tour's example: the user's saved tabs, command and log must stay as they are. */
	const tour = example?.tour ?? false;
	// at most one of Program and Steps is collapsed, so the other always gets the width; Steps starts collapsed (the
	// tour shows it)
	const [collapsed, setCollapsed] = useState<"program" | "steps" | null>(tour ? null : "steps");
	const toggle = (panel: "program" | "steps") => setCollapsed((c) => (c === panel ? null : panel));
	const [startFiles] = useState(() => example?.files ?? loadFiles() ?? t.startFiles);
	const d = useDebugger(startFiles, example?.command, example?.log, () => setLeft({ terminal: true, files: true }));
	const { run, files, terminal } = d.view;
	useEffect(() => {
		if (!tour) saveFiles(files);
	}, [tour, files]);
	const { command, log } = shareLog(terminal);
	useEffect(() => {
		if (!tour) saveCommand(command);
	}, [tour, command]);
	// log is a new array on every render (each step), its entries are not: save only when one of them changes
	const savedLog = useRef<TerminalEntry[] | null>(null);
	useEffect(() => {
		const last = savedLog.current;
		if (last && last.length === log.length && last.every((e, i) => e === log[i])) return;
		savedLog.current = log;
		if (!tour) saveLog(log);
	});

	/** The tour's run was moved to the step the tour talks about; only once, the run itself starts at step 1. */
	const jumped = useRef(false);
	useEffect(() => {
		if (!tour || !run || jumped.current) return;
		jumped.current = true;
		d.controls.onJump(TOUR_STEP);
	});

	const openPuzzle = useOpenPuzzle();

	// the router keeps state and query across a reload, which would bring the example back over the saved edits
	const navigate = useNavigate();
	useEffect(() => {
		if (example || link) void navigate(routes.debugger, { replace: true });
	}, [example, link, navigate]);

	return (
		<div className={s.page}>
			<ControlBar
				position={
					run && {
						step: run.current.step,
						total: run.current.total,
						cycles: run.cycles.map((c) => c.size),
					}
				}
				playing={d.view.playing}
				speed={d.view.speed}
				busy={d.view.busy}
				{...d.controls}
			/>
			<div className={`${s.body} ${left.terminal && left.files ? s.narrowLeft : ""}`}>
				<div className={`${s.left} ${leftClass}`}>
					<Terminal
						entries={d.view.terminal}
						prompt={d.view.prompt}
						{...d.terminal}
						collapsed={left.terminal}
						onToggle={() => toggleLeft("terminal")}
					/>
					<FileTabs
						files={d.view.files}
						active={d.view.activeFile}
						highlight={run?.current.source ?? null}
						{...d.files}
						collapsed={left.files}
						onToggle={() => toggleLeft("files")}
					/>
				</div>
				<div className={s.right}>
					{run ? (
						<>
							<StepCard snapshot={run.current} readLine={left.files ? run.readLine : null} />
							<div className={`${s.pair} ${collapsed ? s[collapsed] : ""}`}>
								<Program
									program={run.program}
									current={run.current.command}
									outcomes={run.outcomes}
									breakpoints={run.breakpoints}
									onToggleBreakpoint={d.onToggleBreakpoint}
									onPuzzle={() => openPuzzle(command)}
									collapsed={collapsed === "program"}
									onToggle={() => toggle("program")}
								/>
								<Steps
									cycles={run.cycles}
									current={run.current.step}
									expanded={run.expanded}
									onJump={d.controls.onJump}
									onToggleCycle={d.onToggleCycle}
									sections={run.program.map((row) => row.section)}
									collapsed={collapsed === "steps"}
									onToggle={() => toggle("steps")}
								/>
							</div>
						</>
					) : (
						<Panel className={s.idle}>
							<div className={s.idleText}>
								{/* a link over the limit opened nothing: say so where the run would be */}
								<p className={s.idleTitle}>
									{link === "tooLarge" ? t.share.opened.tooLargeTitle : t.idle.title}
								</p>
								<p>{link === "tooLarge" ? t.share.opened.tooLarge(LINK_LIMIT_MB) : t.idle.text}</p>
							</div>
						</Panel>
					)}
				</div>
			</div>
			<OpenFilesDialog opening={d.view.opening} limitMb={LINK_LIMIT_MB} onAnswer={d.onOpenAnswer} />
		</div>
	);
}
