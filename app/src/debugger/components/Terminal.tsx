import { memo, useEffect, useRef } from "react";
import { useTexts } from "../../shared/lang";
import type { TerminalEntry } from "../types";
import { entryLines, terminalText } from "../view";
import { Button } from "../../shared/components/ui/Button";
import { CopyButton } from "../../shared/components/ui/CopyButton";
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
	/** Only the header shows (see Panel). */
	collapsed?: boolean;
	onToggle?: () => void;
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
			{entryLines(entry, t).map((line, i) => (
				<div key={i} className={s[line.kind]}>
					{line.text}
				</div>
			))}
		</div>
	);
});

/** sed's command line: earlier commands with what sed printed, then the prompt. Shift+Enter adds a line. */
export function Terminal({
	entries,
	prompt,
	onPromptChange,
	onSubmit,
	onHistory,
	onClear,
	onComplete,
	collapsed,
	onToggle,
}: TerminalProps) {
	const t = useTexts();
	const screen = useRef<HTMLDivElement>(null);

	// A new entry pushes the prompt down; keep it in view like a real terminal (also when expanding remounts the screen)
	useEffect(() => {
		const el = screen.current;
		if (el) el.scrollTop = el.scrollHeight;
	}, [entries, collapsed]);

	return (
		<Panel
			data-tour="terminal"
			dark
			title={t.terminal.title}
			collapsed={collapsed}
			onToggle={onToggle}
			meta={
				<>
					<span className={s.keys}>{t.terminal.keys}</span>
					<CopyButton
						size="sm"
						text={terminalText(entries, t)}
						copiedLabel={t.terminal.copied}
						disabled={entries.length === 0}>
						{t.terminal.copy}
					</CopyButton>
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
