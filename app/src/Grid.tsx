import {
	Fragment,
	lazy,
	Suspense,
	useEffect,
	useRef,
	useState,
	type AnchorHTMLAttributes,
	type ButtonHTMLAttributes,
	type MouseEvent,
	type ReactNode,
} from "react";
import { flushSync } from "react-dom";
import { Outlet, useHref, useLinkClickHandler, useLocation, useMatch, useNavigate } from "react-router";
import AboutModal from "./pages/AboutModal";
import ShareModal from "./pages/ShareModal";
import TourModal from "./pages/TourModal";
import type { PuzzleIncoming } from "./pages/PuzzleModal";
import { routes, type ModalId } from "./routes";
import { currentScheme, setScheme, type ColorScheme } from "./shared/colorScheme";
import { LANGS, useLang, useTexts } from "./shared/lang";
import { OpenPuzzleContext } from "./shared/openPuzzle";
import { transition } from "./shared/viewTransition";
import { isPuzzleLink, readPuzzleLink } from "./shared/session";
import { IconButton } from "./shared/components/ui/IconButton";
import { Segmented } from "./shared/components/ui/Segmented";
import { Sheet, SheetCard } from "./shared/components/ui/Sheet";
import { Fireworks } from "./tour/components/Fireworks";
import { Tour } from "./tour/components/Tour";
import { TourOffer } from "./tour/components/TourOffer";
import { useTour } from "./tour/useTour";
import s from "./Grid.module.css";

/** Loads the puzzle's code (Blockly, most of the app's size) once; called on hover so the click usually finds it ready. */
const loadPuzzle = () => import("./pages/PuzzleModal");

/** The puzzle, loaded on first use; a failed download (offline) shows a notice instead of breaking the app. */
const PuzzleModal = lazy(() =>
	loadPuzzle().catch(() => ({
		default: ({ open, onClose }: { open: boolean; onClose: () => void }) => (
			<PuzzleNotice failed open={open} onClose={onClose} />
		),
	})),
);

/**
 * Wrapper of the whole app, the same on every page: navbar on top, the page of the current route below
 * (<Outlet />), modal sections over it. At most one modal is open.
 */
export default function Grid() {
	const [modal, setModal] = useState<ModalId | null>(null);
	/** The puzzle was opened once: from then on it stays mounted, so its window can animate closing. */
	const [puzzleUsed, setPuzzleUsed] = useState(false);
	/** The last command sent to the puzzle from a page; a new object makes the puzzle turn it into blocks. */
	const [incoming, setIncoming] = useState<PuzzleIncoming | null>(null);
	const showPuzzle = (incoming: PuzzleIncoming) => {
		setIncoming(incoming);
		setPuzzleUsed(true);
		setModal("puzzle");
	};
	const openPuzzle = (command: string) => showPuzzle({ command });
	const close = () => setModal(null);
	const tour = useTour({
		openPuzzle,
		closeModals: close,
		// unmounted, so the tour's blocks do not stay in the puzzle
		onEnd: () => {
			setPuzzleUsed(false);
			setIncoming(null);
		},
	});
	const helpButton = useRef<HTMLButtonElement>(null);
	const touring = tour.running !== null;
	// a tour that ends gives the focus to the button that starts it again; its own dialog is gone by then
	useEffect(() => {
		if (!touring) return;
		const button = helpButton.current;
		return () => button?.focus();
	}, [touring]);
	const { pathname, search } = useLocation();
	const navigate = useNavigate();
	// A puzzle link (?p=) opens the puzzle with its command, or says it is broken; the query goes, so a reload does
	// not import it again.
	useEffect(() => {
		if (!isPuzzleLink(search)) return;
		void readPuzzleLink(search).then((command) => {
			navigate(pathname, { replace: true });
			showPuzzle(command === null ? { brokenLink: true } : { command });
		});
		// showPuzzle is left out: it is a new function on every render
	}, [search, pathname, navigate]);
	const t = useTexts();
	const { lang, setLang } = useLang();
	const [scheme, setSchemeState] = useState<ColorScheme>(currentScheme);
	/** Switches the scheme; the new colors spread from the switch (from the middle of it for a keyboard click). */
	function toggleScheme(e: MouseEvent<HTMLButtonElement>) {
		const next = scheme === "dark" ? "light" : "dark";
		const box = e.currentTarget.getBoundingClientRect();
		const from = { x: box.left + box.width / 2, y: box.top + box.height / 2 };
		// flushSync: the icon must change inside the switch, so it is drawn in the new colors
		setScheme(next, from, () => flushSync(() => setSchemeState(next)));
	}

	return (
		<div className={s.frame}>
			<header className={s.bar}>
				<h1 className={s.brand}>
					<code className={s.brandMark}>{t.brand.mark}</code>
					{t.brand.rest}
				</h1>
				<nav aria-label={t.nav.label} className={s.tabs} data-tour="sections">
					<RouteTab to={routes.guide}>{t.nav.guide}</RouteTab>
					<RouteTab to={routes.debugger}>{t.nav.debugger}</RouteTab>
					<NavTab
						active={modal === "puzzle"}
						onPointerEnter={() => void loadPuzzle().catch(() => {})}
						onFocus={() => void loadPuzzle().catch(() => {})}
						onClick={() => {
							setPuzzleUsed(true);
							setModal("puzzle");
						}}>
						{t.nav.puzzle}
					</NavTab>
				</nav>
				<div className={s.end} data-tour="tools">
					<Segmented
						label={t.lang.label}
						options={LANGS.map((l) => ({ value: l, label: t.lang[l] }))}
						value={lang}
						onChange={setLang}
					/>
					<IconButton
						variant="round"
						icon={scheme === "dark" ? "sun" : "moon"}
						label={scheme === "dark" ? t.nav.toLight : t.nav.toDark}
						onClick={toggleScheme}
					/>
					<IconButton variant="round" icon="link" label={t.nav.share} onClick={() => setModal("share")} />
					<IconButton
						ref={helpButton}
						variant="round"
						icon="help"
						label={t.tour.title}
						onClick={() => setModal("tour")}
					/>
					<IconButton variant="round" icon="info" label={t.nav.about} onClick={() => setModal("about")} />
				</div>
			</header>

			<div className={s.page}>
				<OpenPuzzleContext value={openPuzzle}>
					{/* key: after a tour the page starts afresh, so the debugger opens the user's own tabs again */}
					<Fragment key={tour.ended}>
						<Outlet />
					</Fragment>
				</OpenPuzzleContext>
			</div>

			{/* Mounted from the first opening on, so the code loads on first use (Sheet shows nothing when closed) */}
			{puzzleUsed && (
				<Suspense fallback={<PuzzleNotice open={modal === "puzzle"} onClose={close} />}>
					<PuzzleModal open={modal === "puzzle"} onClose={close} incoming={incoming} />
				</Suspense>
			)}
			<AboutModal open={modal === "about"} onClose={close} />
			<ShareModal open={modal === "share"} onClose={close} />
			<TourModal open={modal === "tour"} onClose={close} onStart={tour.start} />
			{tour.offered && <TourOffer onStart={() => tour.start("all")} onDismiss={tour.dismiss} />}
			{tour.running && (
				<Tour stops={tour.running.stops} index={tour.running.index} onGo={tour.go} onEnd={tour.end} />
			)}
			{tour.finished && <Fireworks onDone={tour.celebrated} />}
		</div>
	);
}

/** NavTab bound to a route: router link, active on its path and below it. */
function RouteTab({ to, children }: { to: string; children: ReactNode }) {
	const href = useHref(to);
	const linkClick = useLinkClickHandler(to);
	const navigate = useNavigate();
	const active = useMatch({ path: to, end: false }) !== null;
	return (
		<NavTab
			href={href}
			active={active}
			onClick={(e) => {
				// another section slides in; a click with a modifier key opens a new tab as links do
				if (active || e.button !== 0 || e.metaKey || e.altKey || e.ctrlKey || e.shiftKey) return linkClick(e);
				e.preventDefault();
				transition("page", () => flushSync(() => void navigate(to)));
			}}>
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

/** The puzzle's window with one line of text, while its code loads or when it failed to. */
function PuzzleNotice({ failed, open, onClose }: { failed?: boolean; open: boolean; onClose: () => void }) {
	const t = useTexts();
	return (
		<Sheet open={open} label={t.puzzle.title} size="large" onClose={onClose}>
			<SheetCard title={t.puzzle.title} closeLabel={t.puzzle.close} onClose={onClose}>
				<p>{failed ? t.puzzle.loadFailed : t.puzzle.loading}</p>
			</SheetCard>
		</Sheet>
	);
}
