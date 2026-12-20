import { ShortcutList } from "../shared/components/ui/ShortcutList";
import { Sheet, SheetCard } from "../shared/components/ui/Sheet";
import { useTexts } from "../shared/lang";

/**
 * Files the build puts next to the app (postbuild) and the repository, linked from the licence notice. The files
 * are relative: under HashRouter the page URL is always the app's folder, wherever it is served.
 */
const LINKS = {
	licenses: "licenses.txt",
	source: "source.tar.gz",
	repo: "https://github.com/Danneschs/sed-id",
};

/**
 * "O programu" (About) modal, opened by the navbar info icon: what the app is for, the keyboard shortcuts
 * and the licence notice with links to the licenses and the source code (required by the GPL).
 */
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
				<h3>{t.about.license.title}</h3>
				<p>{t.about.license.text}</p>
				<p>
					<a href={LINKS.licenses}>{t.about.license.licenses}</a>
					{" · "}
					<a href={LINKS.source} download>
						{t.about.license.source}
					</a>
					{" · "}
					<a href={LINKS.repo} target="_blank" rel="noopener">
						{t.about.license.repo}
					</a>
				</p>
			</SheetCard>
		</Sheet>
	);
}
