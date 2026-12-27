import { Button } from "../../shared/components/ui/Button";
import { useTexts } from "../../shared/lang";
import s from "./TourOffer.module.css";

/** Card in the corner of the window that offers the tour on the first visit. */
export function TourOffer({ onStart, onDismiss }: { onStart?: () => void; onDismiss?: () => void }) {
	const t = useTexts();
	return (
		<aside className={s.offer} aria-label={t.tour.title}>
			<p className={s.title}>{t.tour.offer.title}</p>
			<p>{t.tour.offer.text}</p>
			<div className={s.buttons}>
				<Button size="sm" onClick={onDismiss}>
					{t.tour.offer.dismiss}
				</Button>
				<Button size="sm" variant="primary" onClick={onStart}>
					{t.tour.offer.start}
				</Button>
			</div>
		</aside>
	);
}
