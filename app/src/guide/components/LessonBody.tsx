import { Fragment, type ReactNode } from "react";
import { useTexts } from "../../shared/lang";
import type { Block, Example } from "../types";
import { Inline } from "./Inline";
import s from "./LessonBody.module.css";

/** Blocks of a lesson: paragraphs, "Co si zapamatovat" boxes and examples drawn by renderExample (index = block index). */
export function LessonBody({
	blocks,
	renderExample,
}: {
	blocks: Block[];
	renderExample: (example: Example, index: number) => ReactNode;
}) {
	const t = useTexts();
	return (
		<div className={s.body}>
			{blocks.map((block, i) =>
				typeof block === "string" ? (
					<p key={i}>
						<Inline text={block} />
					</p>
				) : "example" in block ? (
					<Fragment key={i}>{renderExample(block.example, i)}</Fragment>
				) : (
					<aside key={i} className={s.remember}>
						<b>{t.guide.remember}</b>
						<p>
							<Inline text={block.remember} />
						</p>
					</aside>
				),
			)}
		</div>
	);
}
