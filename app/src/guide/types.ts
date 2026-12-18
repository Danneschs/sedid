/** Topics of the reference (Příručka). */
export type RefTopic = "prepinace" | "adresy" | "prikazy" | "s" | "regex";
/** An example: a sed command line over one file (guide.exampleFile of the texts) with the given text. */
export type Example = { command: string; input: string };
/** A lesson block: a paragraph (inline-formatted), a played example, or a "Co si zapamatovat" box. */
export type Block = string | { example: Example } | { remember: string };
/** A lesson of the guide: its title (inline-formatted) and its blocks in order. */
export type Lesson = { title: string; blocks: Block[] };
/** Where the guide is: a lesson (1-based) or a reference topic. */
export type GuideLocation = { lesson: number } | { topic: RefTopic };
/** A reference row: syntax (shown as code) and its explanation (inline-formatted). */
export type RefRow = [syntax: string, explain: string];
/** A reference example; command reads guide.exampleFile = input; output = what sed prints. */
export type RefExample = { command: string; input: string; output: string };
