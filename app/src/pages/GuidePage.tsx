import { Link, Navigate, useParams } from "react-router";
import { cs } from "../cs";
import { Inline } from "../guide/components/Inline";
import { GuideMenu } from "../guide/components/GuideMenu";
import { parseGuidePath, REF_TOPICS } from "../guide/paths";
import { routes } from "../routes";
import s from "./GuidePage.module.css";

/** Průvodce SEDem section: lessons and reference, the part of the path after /guide/ picks the page. */
export default function GuidePage() {
	const { lessons, topics } = cs.guide;
	const current = parseGuidePath(useParams()["*"] ?? "", lessons.length);
	if (!current) return <Navigate to={routes.lesson(1)} replace />;

	const titles = lessons.map((l) => l.title);
	const nextLink =
		"lesson" in current
			? current.lesson < lessons.length
				? { to: routes.lesson(current.lesson + 1), title: titles[current.lesson] }
				: { to: routes.topic(REF_TOPICS[0]), title: topics[REF_TOPICS[0]] }
			: null;

	return (
		<div className={s.page}>
			<GuideMenu lessons={titles} current={current} />
			<main className={s.main}>
				<article className={s.col}>
					{"lesson" in current ? (
						<>
							<p className={s.kicker}>{cs.guide.lessonOf(current.lesson, lessons.length)}</p>
							<h2>
								<Inline text={titles[current.lesson - 1]} />
							</h2>
						</>
					) : (
						<h2>{topics[current.topic]}</h2>
					)}
					{nextLink && (
						<nav className={s.nav}>
							<Link to={nextLink.to}>
								<Inline text={cs.guide.next(nextLink.title)} />
							</Link>
						</nav>
					)}
				</article>
			</main>
		</div>
	);
}
