import { cs } from "../cs";
import type { Command } from "../shared/sed/commands";
import { defineBlock, type BlockSpec } from "./blockSpec";

/** Escapes text for one part of an s command: the / delimiter and newlines (GNU sed reads \n as a newline). */
const escapePart = (text: string) => text.replaceAll("/", "\\/").replaceAll("\n", "\\n");

/** Keeps only the s flags the puzzle allows (the w flag needs a file name, so it is left out). */
const keepFlags = (text: string) => text.replace(/[^gpiImMe0-9]/g, "");

/** Every command the puzzle offers. Adding a command = one entry here (+ its texts in cs.ts). */
export const blockSpecs = {
	s: defineBlock({
		params: {
			pattern: { label: cs.argLabels.s.pattern },
			replacement: { label: cs.argLabels.s.replacement },
			flags: { label: cs.argLabels.s.flags, validate: keepFlags },
		},
		code: (v) => `s/${escapePart(v.pattern)}/${escapePart(v.replacement)}/${v.flags}`,
	}),
	p: defineBlock({
		params: {},
		code: () => "p",
	}),
} satisfies Partial<Record<Command, BlockSpec>>;
