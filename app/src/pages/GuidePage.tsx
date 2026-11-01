import { cs } from "../cs";
import s from "./GuidePage.module.css";

/** Průvodce SEDem section: introduction to sed. Placeholder for now. */
export default function GuidePage() {
	return (
		<div className={s.page}>
			<div className={s.card}>
				<h2>{cs.nav.guide}</h2>
				<p>{cs.placeholder}</p>
			</div>
		</div>
	);
}
