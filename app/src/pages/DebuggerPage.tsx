import { useState } from "react";
import { cs } from "../cs";
import { ControlBar } from "../debugger/components/ControlBar";
import { Panel } from "../debugger/components/Panel";
import { Terminal } from "../debugger/components/Terminal";
import { sampleView } from "../debugger/sample";
import s from "./DebuggerPage.module.css";

/**
 * Debugger section, route /debugger (default): control bar on top, terminal and files on the left,
 * the current step, program and steps on the right. Shows sample data until sed is connected.
 */
export default function DebuggerPage() {
	const [prompt, setPrompt] = useState(sampleView.prompt);
	const { run } = sampleView;

	return (
		<div className={s.page}>
			<ControlBar
				position={run && { step: run.current.step, total: run.current.total }}
				playing={sampleView.playing}
				speed={sampleView.speed}
			/>
			<div className={s.body}>
				<div className={s.left}>
					<Terminal entries={sampleView.terminal} prompt={prompt} onPromptChange={setPrompt} />
				</div>
				<div className={s.right}>
					{!run && (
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
