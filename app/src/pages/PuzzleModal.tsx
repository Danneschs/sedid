import { useState } from "react";
import { useNavigate } from "react-router";
import { cs } from "../cs";
import { routes, type DebuggerState } from "../routes";
import { TryButton } from "../shared/components/TryButton";
import { CopyButton } from "../shared/components/ui/CopyButton";
import { Sheet, SheetCard } from "../shared/components/ui/Sheet";
import { START_FILES, loadFiles } from "../shared/session";
import { quoteWord } from "../shared/sed/shell";
import { BlocklyWorkspace } from "../puzzle/BlocklyWorkspace";
import { shellCommand } from "../puzzle/SedBlocks";
import s from "./PuzzleModal.module.css";

/**
 * Skládačka section: a modal over the current page, opened from the navbar. Blocks on a canvas build a sed command,
 * which can be copied or tried in the debugger on the debugger's saved tabs (its first tab is the input).
 */
export default function PuzzleModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	// Lives only while the modal is open: Sheet unmounts its content on close.
	const [script, setScript] = useState("");
	/** The browser refused the last copy. */
	const [copyFailed, setCopyFailed] = useState(false);
	const navigate = useNavigate();
	const command = shellCommand(script);

	function close() {
		setCopyFailed(false);
		onClose();
	}

	function tryIt() {
		// the tabs the debugger has open, or would open on the first visit; with none left it gets the start ones
		const saved = loadFiles();
		const files = saved?.length ? saved : START_FILES;
		close();
		void navigate(routes.debugger, {
			state: { command: `${command} ${quoteWord(files[0].name)}`, files } satisfies DebuggerState,
		});
	}

	return (
		<Sheet open={open} label={cs.puzzle.title} size="large" onClose={close}>
			<SheetCard title={cs.puzzle.title} closeLabel={cs.puzzle.close} onClose={close}>
				<div className={s.canvas}>
					<BlocklyWorkspace onChange={setScript} resizeLabel={cs.puzzle.resizePalette} />
				</div>
				<section className={s.result} aria-label={cs.puzzle.result}>
					<div className={s.head}>
						<h3>{cs.puzzle.result}</h3>
						<CopyButton
							variant="soft"
							size="sm"
							text={command}
							copiedLabel={cs.puzzle.copied}
							disabled={!script}
							onCopy={(ok) => setCopyFailed(!ok)}>
							{cs.puzzle.copy}
						</CopyButton>
						<TryButton disabled={!script} onClick={tryIt} />
					</div>
					<pre>
						<code>{command}</code>
					</pre>
					{copyFailed && <p className={s.failed}>{cs.puzzle.copyFailed}</p>}
				</section>
			</SheetCard>
		</Sheet>
	);
}
