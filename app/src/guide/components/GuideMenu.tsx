import { useRef } from "react";
import { Link } from "react-router";
import { cs } from "../../cs";
import { routes } from "../../routes";
import { REF_TOPICS } from "../paths";
import type { GuideLocation } from "../types";
import { Inline } from "./Inline";
import s from "./GuideMenu.module.css";

/**
 * Menu of the guide: lessons and reference topics, the current one highlighted. On a narrow window it is
 * a collapsed <details>; choosing an item closes it.
 */
export function GuideMenu({ lessons, current }: { lessons: string[]; current: GuideLocation }) {
	const details = useRef<HTMLDetailsElement>(null);
	const close = () => details.current?.removeAttribute("open");
	const item = (to: string, key: string, on: boolean, mark: string | null, label: React.ReactNode) => (
		<Link
			key={key}
			to={to}
			className={`${s.item} ${on ? s.on : ""}`}
			aria-current={on ? "page" : undefined}
			onClick={close}>
			{mark && <i>{mark}</i>}
			{label}
		</Link>
	);

	return (
		<details ref={details} className={s.menu}>
			<summary className={s.toggle}>{cs.guide.menu.toggle}</summary>
			<nav className={s.list}>
				<h3>{cs.guide.menu.lessons}</h3>
				{lessons.map((title, i) =>
					item(
						routes.lesson(i + 1),
						`l${i}`,
						"lesson" in current && current.lesson === i + 1,
						String(i + 1),
						<Inline text={title} />,
					),
				)}
				<h3>{cs.guide.menu.reference}</h3>
				{REF_TOPICS.map((t) =>
					item(routes.topic(t), t, "topic" in current && current.topic === t, null, cs.guide.topics[t]),
				)}
			</nav>
		</details>
	);
}
