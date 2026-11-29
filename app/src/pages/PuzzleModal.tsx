import { useState } from "react";
import { cs } from "../cs";
import { Sheet, SheetCard } from "../shared/components/Sheet";
import { BlocklyWorkspace } from "../puzzle/BlocklyWorkspace";
import { shellCommand } from "../puzzle/SedBlocks";
import s from "./PuzzleModal.module.css";

/** Skládačka section: a modal over the current page, opened from the navbar. Blocks on a canvas build a sed command. */
export default function PuzzleModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	// Lives only while the modal is open: Sheet unmounts its content on close.
	const [script, setScript] = useState("");

	return (
		<Sheet open={open} label={cs.puzzle.title} size="large" onClose={onClose}>
			<SheetCard title={cs.puzzle.title} closeLabel={cs.puzzle.close} onClose={onClose}>
				<div className={s.canvas}>
					<BlocklyWorkspace onChange={setScript} />
					{!script && <p className={s.hint}>{cs.puzzle.emptyCanvas}</p>}
				</div>
				<section className={s.result} aria-label={cs.puzzle.result}>
					<h3>{cs.puzzle.result}</h3>
					<pre>
						<code>{shellCommand(script)}</code>
					</pre>
				</section>
			</SheetCard>
		</Sheet>
	);
}
