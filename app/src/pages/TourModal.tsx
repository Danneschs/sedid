import { Sheet, SheetCard } from "../shared/components/ui/Sheet";
import { useTexts } from "../shared/lang";
import { TOUR_SCOPES, type TourScope } from "../tour/stops";
import s from "./TourModal.module.css";

/** "Prohlídka aplikace" (tour) modal, opened by the navbar help icon: choose the tour of the whole app or of one part. */
export default function TourModal({
	open,
	onClose,
	onStart,
}: {
	open: boolean;
	onClose: () => void;
	onStart: (scope: TourScope) => void;
}) {
	const t = useTexts();
	return (
		<Sheet open={open} label={t.tour.title} size="small" onClose={onClose}>
			<SheetCard title={t.tour.title} closeLabel={t.tour.close} onClose={onClose}>
				<p>{t.tour.text}</p>
				<ul className={s.list}>
					{TOUR_SCOPES.map((scope) => {
						const [name, about] = t.tour.scopes[scope];
						return (
							<li key={scope}>
								<button type="button" className={s.scope} onClick={() => onStart(scope)}>
									<strong>{name}</strong>
									<span>{about}</span>
								</button>
							</li>
						);
					})}
				</ul>
			</SheetCard>
		</Sheet>
	);
}
