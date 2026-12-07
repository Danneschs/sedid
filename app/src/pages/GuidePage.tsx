import { useEffect } from "react";
import { Link, Navigate, useLocation, useParams } from "react-router";
import { cs } from "../cs";
import { Inline } from "../guide/components/Inline";
import { GuideMenu } from "../guide/components/GuideMenu";
import { RefCommands } from "../guide/components/RefCommands";
import { RefTable } from "../guide/components/RefTable";
import { parseGuidePath, REF_TOPICS } from "../guide/paths";
import { routes } from "../routes";
import { commandExplain, commandName, groups, palette } from "../shared/sed/commands";
import s from "./GuidePage.module.css";

const MANUAL_URL = "https://www.gnu.org/software/sed/manual/";

/** Anchor ids of commands whose code is not a valid id fragment. */
const ANCHOR_NAMES: Record<string, string> = { "=": "eq", ":": "colon", "{": "brace", "#": "hash" };
/** Anchor id of a command in the command reference (`cmd-s`, `cmd-eq`, ...). */
const anchorId = (command: string) => `cmd-${ANCHOR_NAMES[command] ?? command}`;

/** Průvodce SEDem section: lessons and reference, the part of the path after /guide/ picks the page. */
export default function GuidePage() {
	const { lessons, topics, reference: ref } = cs.guide;
	const current = parseGuidePath(useParams()["*"] ?? "", lessons.length);
	const { hash } = useLocation();
	const onCommands = current !== null && "topic" in current && current.topic === "prikazy";
	// React-router does not scroll to #anchors; do it on load and on every hash change.
	useEffect(() => {
		if (onCommands && hash) document.getElementById(hash.slice(1))?.scrollIntoView();
	}, [onCommands, hash]);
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
										name: cs.puzzle.groups[g],
										commands: palette[g].map((c) => ({
											id: anchorId(c),
											syntax: ref.syntax[c],
											name: commandName(c),
											explain: commandExplain(c),
											example: ref.examples[c],
										})),
									}))}
								/>
							)}
							{current.topic !== "prikazy" && (
								<p className={s.source}>
									{ref.source} <a href={MANUAL_URL}>{ref.sourceLink}</a>
								</p>
							)}
						</>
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
