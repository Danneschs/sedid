import { useEffect, useRef } from "react";
import { cs } from "../../cs";
import type { TerminalEntry } from "../types";
import { Panel } from "./Panel";
import s from "./Terminal.module.css";

type TerminalProps = {
	entries: TerminalEntry[];
	prompt: string;
	onPromptChange?: (text: string) => void;
	/** Enter without Shift. */
	onSubmit?: () => void;
};

/** sed's command line: earlier commands with what sed printed, then the prompt. Shift+Enter adds a line. */
export function Terminal({ entries, prompt, onPromptChange, onSubmit }: TerminalProps) {
	const screen = useRef<HTMLDivElement>(null);

	// A new entry pushes the prompt down; keep it in view like a real terminal
	useEffect(() => {
		const el = screen.current;
		if (el) el.scrollTop = el.scrollHeight;
	}, [entries]);

	return (
		<Panel dark title={cs.terminal.title} meta={cs.terminal.keys} className={s.terminal}>
			<div ref={screen} className={s.screen}>
				<div aria-live="polite">
					{entries.length === 0 && <p className={s.dim}>{cs.terminal.example}</p>}
					{entries.map((entry, i) => (
						<div key={i} className={s.entry}>
							<div>
								<span className={s.sign}>$ </span>
								{entry.command}
							</div>
							{/* sed's output ends with a newline; a trailing empty line would only add a gap */}
							{entry.output && <div className={s.out}>{entry.output.replace(/\n$/, "")}</div>}
							{entry.error && <div className={s.error}>{entry.error}</div>}
							{entry.stepping && (
								<div className={s.dim}>
									({cs.terminal.stepping(entry.stepping.step, entry.stepping.total)})
									{!entry.output && ` ${cs.output.nothingToStep}`}
								</div>
							)}
						</div>
					))}
				</div>
				<div className={s.promptLine}>
					<span className={s.sign} aria-hidden="true">
						${" "}
					</span>
					{/* The hidden copy of the text sizes the field, so a long command wraps instead of scrolling inside */}
					<div className={s.field} data-value={prompt}>
						<textarea
							className={s.input}
							aria-label={cs.terminal.prompt}
							rows={1}
							spellCheck={false}
							autoCapitalize="off"
							autoComplete="off"
							value={prompt}
							onChange={(e) => onPromptChange?.(e.target.value)}
							onKeyDown={(e) => {
								if (e.key !== "Enter" || e.shiftKey) return;
								e.preventDefault();
								onSubmit?.();
							}}
						/>
					</div>
				</div>
			</div>
		</Panel>
	);
}
