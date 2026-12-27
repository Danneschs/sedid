import { useState, type ReactNode } from "react";
import { Link } from "react-router";
import { useTexts } from "../../shared/lang";
import { routes } from "../../routes";
import { REF_TOPICS } from "../paths";
import type { GuideLocation } from "../types";
import { Inline } from "./Inline";
import s from "./GuideMenu.module.css";

/**
 * Menu of the guide: lessons and reference topics, the current one highlighted. On a narrow window it is
 * list collapsed under an "Obsah" button; choosing an item closes it.
 */
export function GuideMenu({ lessons, current }: { lessons: string[]; current: GuideLocation }) {
	const t = useTexts();
	const [open, setOpen] = useState(false);
	const close = () => setOpen(false);
	const item = (to: string, key: string, on: boolean, mark: string | null, label: ReactNode) => (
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
		<div className={s.menu} data-tour="lessons">
			<button type="button" className={s.toggle} aria-expanded={open} onClick={() => setOpen(!open)}>
				{t.guide.menu.toggle}
			</button>
			<nav className={`${s.list} ${open ? s.open : ""}`}>
				<h3>{t.guide.menu.lessons}</h3>
				{lessons.map((title, i) =>
					item(
						routes.lesson(i + 1),
						`l${i}`,
						"lesson" in current && current.lesson === i + 1,
						String(i + 1),
						<Inline text={title} />,
					),
				)}
				<h3>{t.guide.menu.reference}</h3>
				{REF_TOPICS.map((topic) =>
					item(
						routes.topic(topic),
						topic,
						"topic" in current && current.topic === topic,
						null,
						t.guide.topics[topic],
					),
				)}
			</nav>
		</div>
	);
}
