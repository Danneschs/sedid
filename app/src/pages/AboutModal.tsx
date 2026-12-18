import { ShortcutList } from "../shared/components/ui/ShortcutList";
import { Sheet, SheetCard } from "../shared/components/ui/Sheet";
import { useTexts } from "../shared/lang";

/** "O programu" (About) modal, opened by the navbar info icon: what the app is for and the keyboard shortcuts. */
export default function AboutModal({ open, onClose }: { open: boolean; onClose: () => void }) {
	const t = useTexts();
	const shortcuts: [string, string][] = [
		[t.toolbar.runKey, t.toolbar.run],
		[t.toolbar.stepKey, t.toolbar.step],
		[t.toolbar.stepBackKey, t.toolbar.stepBack],
		[t.toolbar.toBreakpointKey, t.toolbar.toBreakpoint],
		[t.program.breakpointKey, t.about.toggleBreakpoint],
		[t.puzzle.closeKey, t.about.closeWindow],
		[t.about.deleteKey, t.about.deletePiece],
	];
	return (
		<Sheet open={open} label={t.about.title} size="small" onClose={onClose}>
			<SheetCard title={t.about.title} closeLabel={t.about.close} onClose={onClose}>
				{t.about.text.map((p) => (
					<p key={p}>{p}</p>
				))}
				<h3>{t.about.shortcuts}</h3>
				<ShortcutList items={shortcuts} />
			</SheetCard>
		</Sheet>
	);
}
