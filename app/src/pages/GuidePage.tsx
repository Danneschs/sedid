import { useEffect, useRef } from "react";
import { Link, Navigate, useLocation, useNavigate, useParams } from "react-router";
import { useTexts } from "../shared/lang";
import { Inline } from "../guide/components/Inline";
import { GuideMenu } from "../guide/components/GuideMenu";
import { LessonBody } from "../guide/components/LessonBody";
import { Player } from "../guide/components/Player";
import { RefCommands } from "../guide/components/RefCommands";
import { RefTable } from "../guide/components/RefTable";
import { parseGuidePath, REF_TOPICS } from "../guide/paths";
import type { Example } from "../guide/types";
import { useExample } from "../guide/useExample";
import { routes, type DebuggerState } from "../routes";
import { useOpenPuzzle } from "../shared/openPuzzle";
import { commandExplain, commandName, groups, palette } from "../shared/sed/commands";
import s from "./GuidePage.module.css";

const MANUAL_URL = "https://www.gnu.org/software/sed/manual/";

/** Anchor ids of commands whose code is not a valid id fragment. */
const ANCHOR_NAMES: Record<string, string> = { "=": "eq", ":": "colon", "{": "brace", "#": "hash" };
/** Anchor id of a command in the command reference (`cmd-s`, `cmd-eq`, ...). */
const anchorId = (command: string) => `cmd-${ANCHOR_NAMES[command] ?? command}`;

/** A played lesson example: useExample holds its run and position; "Vyzkoušet" opens it in the debugger. */
function ExamplePlayer({ example }: { example: Example }) {
	const { command, input } = example;
	const t = useTexts();
	const { data, failed, frame, playing, first, prev, toggle, next } = useExample(example, t.guide.exampleFile);
	const navigate = useNavigate();
	const openPuzzle = useOpenPuzzle();
	return (
		<Player
			command={command}
			input={input.replace(/\n$/, "").split("\n")}
			data={data}
			failed={failed}
			frame={frame}
			playing={playing}
			onFirst={first}
			onPrev={prev}
			onToggle={toggle}
			onNext={next}
			onPuzzle={() => openPuzzle(command)}
			onTry={() =>
				navigate(routes.debugger, {
					state: { command, files: [{ name: t.guide.exampleFile, text: input }] } satisfies DebuggerState,
				})
			}
		/>
	);
}

/** Průvodce SEDem section: lessons and reference, the part of the path after /guide/ picks the page. */
export default function GuidePage() {
	const t = useTexts();
	const { lessons, topics, reference: ref } = t.guide;
	const current = parseGuidePath(useParams()["*"] ?? "", lessons.length);
	const { pathname, hash } = useLocation();
	const main = useRef<HTMLElement>(null);
	// React-router scrolls neither to #anchors nor to the top of a new page, and <main> (not the window) is the
	// scroll box that keeps its position between pages: on a new path or hash go to the anchor, else to the top.
	useEffect(() => {
		const anchor = hash ? document.getElementById(hash.slice(1)) : null;
		if (anchor) anchor.scrollIntoView();
		else main.current?.scrollTo(0, 0);
	}, [pathname, hash]);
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
			<main className={s.main} ref={main}>
				<article className={s.col}>
					{"lesson" in current ? (
						<>
							<p className={s.kicker}>{t.guide.lessonOf(current.lesson, lessons.length)}</p>
							<h2>
								<Inline text={titles[current.lesson - 1]} />
							</h2>
							<LessonBody
								blocks={lessons[current.lesson - 1].blocks}
								renderExample={(example, index) => (
									<ExamplePlayer example={example} key={`${current.lesson}-${index}`} />
								)}
							/>
						</>
					) : (
						<>
							<h2>{topics[current.topic]}</h2>
							<p>
								<Inline text={ref.intro[current.topic]} />
							</p>
							{current.topic === "prepinace" && (
								<RefTable rows={ref.options} head={ref.headings.optionHead} />
							)}
							{current.topic === "adresy" && (
								<RefTable rows={ref.addresses} head={ref.headings.syntaxHead} />
							)}
							{current.topic === "s" && (
								<>
									<h3>{ref.headings.flags}</h3>
									<RefTable rows={ref.sFlags} head={ref.headings.syntaxHead} />
									<h3>{ref.headings.replacement}</h3>
									<RefTable rows={ref.sReplacement} head={ref.headings.syntaxHead} />
								</>
							)}
							{current.topic === "regex" && (
								<>
									<RefTable rows={ref.regex} head={ref.headings.regexHead} />
									<h3>{ref.headings.classes}</h3>
									<RefTable rows={ref.classes} head={ref.headings.syntaxHead} />
								</>
							)}
							{current.topic === "prikazy" && (
								<RefCommands
									groups={groups.map((g) => ({
										name: t.puzzle.groups[g],
										commands: palette[g].map((c) => ({
											id: anchorId(c),
											syntax: ref.syntax[c],
											name: commandName(c, t),
											explain: commandExplain(c, t),
											example: ref.examples[c],
										})),
									}))}
								/>
							)}
							<p className={s.source}>
								{ref.source} <a href={MANUAL_URL}>{ref.sourceLink}</a>
							</p>
						</>
					)}
					{nextLink && (
						<nav className={s.nav}>
							<Link to={nextLink.to}>
								<Inline text={t.guide.next(nextLink.title)} />
							</Link>
						</nav>
					)}
				</article>
			</main>
		</div>
	);
}
