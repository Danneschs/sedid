import { useState } from "react";
import { cs } from "../cs";
import { ControlBar } from "../debugger/components/ControlBar";
import { FileTabs } from "../debugger/components/FileTabs";
import { Panel } from "../shared/components/ui/Panel";
import { Program } from "../debugger/components/Program";
import { StepCard } from "../debugger/components/StepCard";
import { Steps } from "../debugger/components/Steps";
import { Terminal } from "../debugger/components/Terminal";
import { sampleView } from "../debugger/sample";
import s from "./DebuggerPage.module.css";

/**
 * Debugger section, route /debugger (default): control bar on top, terminal and files on the left,
 * the current step, program and steps on the right. Shows sample data: no sed run is connected, so only typing into
 * the terminal and editing and switching files do anything.
 */
export default function DebuggerPage() {
	const [prompt, setPrompt] = useState(sampleView.prompt);
	const [files, setFiles] = useState(sampleView.files);
	const [activeFile, setActiveFile] = useState(sampleView.activeFile);
	const { run } = sampleView;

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
				playing={sampleView.playing}
				speed={sampleView.speed}
			/>
			<div className={s.body}>
				<div className={s.left}>
					<Terminal entries={sampleView.terminal} prompt={prompt} onPromptChange={setPrompt} />
					<FileTabs
						files={files}
						active={activeFile}
						highlight={run?.current.source ?? null}
						onSelect={setActiveFile}
						onChange={(name, text) =>
							setFiles((all) => all.map((f) => (f.name === name ? { ...f, text } : f)))
						}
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
								/>
								<Steps cycles={run.cycles} current={run.current.step} expanded={run.expanded} />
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
