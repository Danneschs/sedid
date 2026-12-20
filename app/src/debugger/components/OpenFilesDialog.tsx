import { useTexts } from "../../shared/lang";
import { Button } from "../../shared/components/ui/Button";
import { Sheet, SheetCard } from "../../shared/components/ui/Sheet";
import type { Opening } from "../types";
import s from "./OpenFilesDialog.module.css";

type OpenFilesDialogProps = {
	/** What to show; null = closed. */
	opening: Opening | null;
	/** The size limit of an opened file, for the tooLarge reason. */
	limitMb: number;
	/** true = replace the tabs of the taken names; false (also Esc and ×) = keep them. */
	onAnswer?: (replace: boolean) => void;
};

/**
 * Small window after opening files from the computer: the files that were not read and why, and, when some names
 * belong to open tabs, the question whether to replace them. Closing it keeps the tabs, so nothing is lost by accident.
 */
export function OpenFilesDialog({ opening, limitMb, onAnswer }: OpenFilesDialogProps) {
	const t = useTexts();
	const keep = () => onAnswer?.(false);

	return (
		<Sheet open={opening !== null} label={t.opening.title} size="small" onClose={keep}>
			{opening && (
				<SheetCard title={t.opening.title} closeLabel={t.about.close} onClose={keep}>
					{opening.refused.length > 0 && (
						<div>
							<p>{t.opening.refused}</p>
							<ul className={s.list}>
								{opening.refused.map((r) => (
									<li key={r.name}>
										<code>{r.name}</code> – {t.opening.refusals[r.refusal](limitMb)}
									</li>
								))}
							</ul>
						</div>
					)}
					{opening.taken.length > 0 && (
						<>
							<div>
								<p>{t.opening.taken}</p>
								<ul className={s.list}>
									{opening.taken.map((f) => (
										<li key={f.name}>
											<code>{f.name}</code>
										</li>
									))}
								</ul>
							</div>
							<div className={s.actions}>
								<Button variant="soft" onClick={keep}>
									{t.opening.keep}
								</Button>
								<Button variant="primary" onClick={() => onAnswer?.(true)}>
									{t.opening.replace}
								</Button>
							</div>
						</>
					)}
				</SheetCard>
			)}
		</Sheet>
	);
}
