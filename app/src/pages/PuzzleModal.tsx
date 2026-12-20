import { useState } from "react";
import { useNavigate } from "react-router";
import { useLang, useTexts } from "../shared/lang";
import { routes, type DebuggerState } from "../routes";
import { TryButton } from "../shared/components/TryButton";
import { CopyButton } from "../shared/components/ui/CopyButton";
import { Sheet, SheetCard } from "../shared/components/ui/Sheet";
import { loadFiles } from "../shared/session";
import { quoteWord } from "../shared/sed/shell";
import { BlocklyWorkspace } from "../puzzle/BlocklyWorkspace";
import { shellCommand } from "../puzzle/SedBlocks";
import { useScriptCheck } from "../puzzle/scriptCheck";
import s from "./PuzzleModal.module.css";

/**
 * Skládačka section: a modal over the current page, opened from the navbar. Blocks on a canvas build a sed command,
 * which can be copied or tried in the debugger on the debugger's saved tabs (its first tab is the input).
 */
export default function PuzzleModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	// Cleared on close: Sheet unmounts the workspace then, so the next opening starts with an empty canvas.
	const [script, setScript] = useState("");
	/** The browser refused the last copy. */
	const [copyFailed, setCopyFailed] = useState(false);
	const navigate = useNavigate();
	const t = useTexts();
	const { lang } = useLang();
	const command = shellCommand(script);
	/** sed's message when it refuses the script; the debugger can still be tried, to look at it there. */
	const invalid = useScriptCheck(script);

	function close() {
		setScript("");
		setCopyFailed(false);
		onClose();
	}

	function tryIt() {
		// the tabs the debugger has open, or would open on the first visit; with none left it gets the start ones
		const saved = loadFiles();
		const files = saved?.length ? saved : t.startFiles;
		close();
		void navigate(routes.debugger, {
			state: { command: `${command} ${quoteWord(files[0].name)}`, files } satisfies DebuggerState,
		});
	}

	return (
		<Sheet open={open} label={t.puzzle.title} size="large" onClose={close}>
			<SheetCard title={t.puzzle.title} closeLabel={t.puzzle.close} onClose={close}>
				<div className={s.canvas}>
					<BlocklyWorkspace lang={lang} onChange={setScript} resizeLabel={t.puzzle.resizePalette} />
				</div>
				<section className={s.result} aria-label={t.puzzle.result}>
					<div className={s.head}>
						<h3>{t.puzzle.result}</h3>
						<CopyButton
							variant="soft"
							size="sm"
							text={command}
							copiedLabel={t.puzzle.copied}
							disabled={!script}
							onCopy={(ok) => setCopyFailed(!ok)}>
							{t.puzzle.copy}
						</CopyButton>
						<TryButton disabled={!script} onClick={tryIt} />
					</div>
					<pre>
						<code>{command}</code>
					</pre>
					<p className={s.failed} aria-live="polite">
						{invalid && (
							<>
								{t.puzzle.invalid} <code lang="en">{invalid}</code>
							</>
						)}
					</p>
					{copyFailed && <p className={s.failed}>{t.puzzle.copyFailed}</p>}
				</section>
			</SheetCard>
		</Sheet>
	);
}
