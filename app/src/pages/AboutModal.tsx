import { cs } from "../cs";
import { ShortcutList } from "../shared/components/ui/ShortcutList";
import { Sheet, SheetCard } from "../shared/components/ui/Sheet";

const t = cs.toolbar;
const shortcuts: [string, string][] = [
	[t.runKey, t.run],
	[t.stepKey, t.step],
	[t.stepBackKey, t.stepBack],
	[t.toBreakpointKey, t.toBreakpoint],
	[cs.program.breakpointKey, cs.about.toggleBreakpoint],
	[cs.puzzle.closeKey, cs.about.closeWindow],
	[cs.about.deleteKey, cs.about.deletePiece],
];

/** "O programu" (About) modal, opened by the navbar info icon: what the app is for and the keyboard shortcuts. */
export default function AboutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	return (
		<Sheet open={open} label={cs.about.title} size="small" onClose={onClose}>
			<SheetCard title={cs.about.title} closeLabel={cs.about.close} onClose={onClose}>
				{cs.about.text.map((p) => (
					<p key={p}>{p}</p>
				))}
				<h3>{cs.about.shortcuts}</h3>
				<ShortcutList items={shortcuts} />
			</SheetCard>
		</Sheet>
	);
}
