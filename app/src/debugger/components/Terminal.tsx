import { memo, useEffect, useRef } from "react";
import { useTexts } from "../../shared/lang";
import type { TerminalEntry } from "../types";
import { Button } from "../../shared/components/ui/Button";
import { Panel } from "../../shared/components/ui/Panel";
import s from "./Terminal.module.css";

type TerminalProps = {
	entries: TerminalEntry[];
	prompt: string;
	onPromptChange?: (text: string) => void;
	/** Enter without Shift. */
	onSubmit?: () => void;
	/** ↑ on the prompt's first line (-1) or ↓ on its last line (1): browse earlier commands. */
	onHistory?: (direction: -1 | 1) => void;
	/** The clear button in the header. */
	onClear?: () => void;
	/** Tab with the cursor at the end of a non-empty prompt: complete the last word. */
	onComplete?: () => void;
};

/** One command and what sed answered. Memoized: typing and stepping re-render only the entry that changed. */
const Entry = memo(function Entry({ entry }: { entry: TerminalEntry }) {
	const t = useTexts();
	return (
		<div className={s.entry}>
			<div>
				<span className={s.sign}>$ </span>
				{entry.command}
			</div>
			{/* sed's output ends with a newline; a trailing empty line would only add a gap. The stepped entry keeps
			    the element even when empty, so a step changes only text, which the live region does not announce */}
			{(entry.output || entry.stepping) && <div className={s.out}>{entry.output.replace(/\n$/, "")}</div>}
			{entry.error && <div className={s.error}>{entry.error.replace(/\n$/, "")}</div>}
			{entry.refusal && <div className={s.error}>{t.terminal.refusals[entry.refusal]}</div>}
			{entry.failed !== undefined && (
				<div className={s.error}>{`${t.notices.text.runFailed} ${entry.failed}`}</div>
			)}
			{entry.notice && (
				<div className={s.dim}>
					{entry.notice.kind === "noInput"
						? t.terminal.notices.noInput
						: t.terminal.notices[entry.notice.kind](entry.notice.steps)}
				</div>
			)}
			{entry.shell && <div className={s.dim}>{t.terminal.shell}</div>}
			{entry.stepping && (
				<div className={s.dim}>
					({t.terminal.stepping(entry.stepping.step, entry.stepping.total)})
					{!entry.output && ` ${t.output.nothingToStep}`}
				</div>
			)}
		</div>
	);
});

/** sed's command line: earlier commands with what sed printed, then the prompt. Shift+Enter adds a line. */
export function Terminal({ entries, prompt, onPromptChange, onSubmit, onHistory, onClear, onComplete }: TerminalProps) {
	const t = useTexts();
	const screen = useRef<HTMLDivElement>(null);

	// A new entry pushes the prompt down; keep it in view like a real terminal
	useEffect(() => {
		const el = screen.current;
		if (el) el.scrollTop = el.scrollHeight;
	}, [entries]);

	return (
		<Panel
			dark
			title={t.terminal.title}
			meta={
				<>
					{t.terminal.keys}
					<Button size="sm" disabled={entries.length === 0} onClick={onClear}>
						{t.terminal.clear}
					</Button>
				</>
			}
			className={s.terminal}>
			<div ref={screen} className={s.screen}>
				{/* Only added entries are announced, not the stepped output changing on every step */}
				<div aria-live="polite" aria-relevant="additions">
					{entries.length === 0 && <p className={s.dim}>{t.terminal.example}</p>}
					{entries.map((entry, i) => (
						<Entry key={i} entry={entry} />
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
							aria-label={t.terminal.prompt}
							rows={1}
							spellCheck={false}
							autoCapitalize="off"
							autoComplete="off"
							value={prompt}
							onChange={(e) => onPromptChange?.(e.target.value)}
							onKeyDown={(e) => {
								const { value, selectionStart, selectionEnd } = e.currentTarget;
								if (e.key === "Enter" && !e.shiftKey) {
									e.preventDefault();
									// A held Enter would start a new run each time the last one finishes
									if (!e.repeat) onSubmit?.();
									return;
								}
								// On an empty prompt Tab moves focus on as usual, so the keyboard can leave the terminal
								if (
									e.key === "Tab" &&
									onComplete &&
									!e.shiftKey &&
									value &&
									selectionEnd === value.length
								) {
									e.preventDefault();
									onComplete();
									return;
								}
								// With a modifier the arrows keep their native meaning (Shift+↑ selects)
								if (!onHistory || e.shiftKey || e.altKey || e.ctrlKey || e.metaKey) return;
								if (e.key === "ArrowUp" && !value.slice(0, selectionStart).includes("\n")) {
									e.preventDefault();
									onHistory(-1);
								} else if (e.key === "ArrowDown" && !value.slice(selectionEnd).includes("\n")) {
									e.preventDefault();
									onHistory(1);
								}
							}}
						/>
					</div>
				</div>
			</div>
		</Panel>
	);
}
