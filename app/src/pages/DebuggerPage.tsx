import { cs } from "../cs";
import { ControlBar } from "../debugger/components/ControlBar";
import { FileTabs } from "../debugger/components/FileTabs";
import { Panel } from "../shared/components/ui/Panel";
import { Program } from "../debugger/components/Program";
import { StepCard } from "../debugger/components/StepCard";
import { Steps } from "../debugger/components/Steps";
import { Terminal } from "../debugger/components/Terminal";
import { useDebugger } from "../debugger/useDebugger";
import s from "./DebuggerPage.module.css";

/** Files the debugger starts with; the terminal's hint runs `sed 's/kočka/pes/' vstup.txt` on them. */
const START_FILES = [{ name: "vstup.txt", text: "kočka leží na okně\npes spí na gauči\nkočka a pes\n" }];

/**
 * Debugger section, route /debugger (default): control bar on top, terminal and files on the left,
 * the current step, program and steps on the right. useDebugger holds the state and runs sed.
 */
export default function DebuggerPage() {
	const d = useDebugger(START_FILES);
	const { run } = d.view;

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
			<div className={s.body}>
				<div className={s.left}>
					<Terminal entries={d.view.terminal} prompt={d.view.prompt} {...d.terminal} />
					<FileTabs
						files={d.view.files}
						active={d.view.activeFile}
						highlight={run?.current.source ?? null}
						{...d.files}
					/>
				</div>
				<div className={s.right}>
					{run ? (
						<>
							<StepCard snapshot={run.current} />
							<div className={s.pair}>
								<Program
									program={run.program}
									current={run.current.command}
									breakpoints={run.breakpoints}
									onToggleBreakpoint={d.onToggleBreakpoint}
								/>
								<Steps
									cycles={run.cycles}
									current={run.current.step}
									expanded={run.expanded}
									onJump={d.controls.onJump}
									onToggleCycle={d.onToggleCycle}
								/>
							</div>
						</>
					) : (
						<Panel className={s.idle}>
							<div className={s.idleText}>
								<p className={s.idleTitle}>{cs.idle.title}</p>
								<p>{cs.idle.text}</p>
							</div>
						</Panel>
					)}
				</div>
			</div>
		</div>
	);
}
