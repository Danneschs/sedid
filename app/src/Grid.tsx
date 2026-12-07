import { useState, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from "react";
import { Outlet, useHref, useLinkClickHandler, useMatch } from "react-router";
import { cs } from "./cs";
import AboutModal from "./pages/AboutModal";
import PuzzleModal from "./pages/PuzzleModal";
import ShareModal from "./pages/ShareModal";
import { routes, type ModalId } from "./routes";
import { IconButton } from "./shared/components/ui/IconButton";
import s from "./Grid.module.css";

/**
 * Wrapper of the whole app, the same on every page: navbar on top, the page of the current route below
 * (<Outlet />), modal sections over it. At most one modal is open.
 */
export default function Grid() {
	const [modal, setModal] = useState<ModalId | null>(null);
	const close = () => setModal(null);

	return (
		<div className={s.frame}>
			<header className={s.bar}>
				<h1 className={s.brand}>
					<code className={s.brandMark}>{cs.brand.mark}</code>
					{cs.brand.rest}
				</h1>
				<nav aria-label={cs.nav.label} className={s.tabs}>
					<RouteTab to={routes.guide}>{cs.nav.guide}</RouteTab>
					<RouteTab to={routes.debugger}>{cs.nav.debugger}</RouteTab>
					<NavTab active={modal === "puzzle"} onClick={() => setModal("puzzle")}>
						{cs.nav.puzzle}
					</NavTab>
				</nav>
				<div className={s.end}>
					<IconButton variant="round" icon="link" label={cs.nav.share} onClick={() => setModal("share")} />
					<IconButton variant="round" icon="info" label={cs.nav.about} onClick={() => setModal("about")} />
				</div>
			</header>

			<div className={s.page}>
				<Outlet />
			</div>

			<PuzzleModal open={modal === "puzzle"} onClose={close} />
			<AboutModal open={modal === "about"} onClose={close} />
			<ShareModal open={modal === "share"} onClose={close} />
		</div>
	);
}

/** NavTab bound to a route: router link, active on its path and below it. */
function RouteTab({ to, children }: { to: string; children: ReactNode }) {
	const href = useHref(to);
	const onClick = useLinkClickHandler(to);
	const active = useMatch({ path: to, end: false }) !== null;
	return (
		<NavTab href={href} active={active} onClick={onClick}>
			{children}
		</NavTab>
	);
}

type NavTabProps = { active?: boolean; children: ReactNode } & (
	| ({ href: string } & AnchorHTMLAttributes<HTMLAnchorElement>)
	| ({ href?: undefined } & ButtonHTMLAttributes<HTMLButtonElement>)
);

/**
 * Tab in the navbar, underlined when active. With href it is a link (aria-current="page" when active),
 * without it a button (a section shown as a modal).
 */
function NavTab({ active, children, ...rest }: NavTabProps) {
	const className = `${s.tab} ${active ? s.active : ""}`;
	if (rest.href !== undefined) {
		return (
			<a {...rest} className={className} aria-current={active ? "page" : undefined}>
				{children}
			</a>
		);
	}
	return (
		<button type="button" {...rest} className={className}>
			{children}
		</button>
	);
}
