import * as Blockly from "blockly/core";

/** Escapes text for one part of an s command: the / delimiter and newlines (GNU sed reads \n as a newline). */
const escapePart = (text: string) => text.replaceAll("/", "\\/").replaceAll("\n", "\\n");

const sed = new Blockly.CodeGenerator("sed");

sed.forBlock["sed_s"] = (block) => {
	const pattern = escapePart(block.getFieldValue("PATTERN"));
	const replacement = escapePart(block.getFieldValue("REPLACEMENT"));
	return `s/${pattern}/${replacement}/${block.getFieldValue("FLAGS")}`;
};

// Blocks stacked under each other are one line of the script, joined by ';'.
sed.scrub_ = (block, code, thisOnly) => {
	const next = block.nextConnection?.targetBlock();
	return next && !thisOnly ? `${code};${sed.blockToCode(next)}` : code;
};

/** sed script built from the workspace: one line per stack of blocks, "" for an empty workspace. */
export const generateScript = (workspace: Blockly.Workspace) => sed.workspaceToCode(workspace).trim();

/** Shell command running the script, with the script in single quotes (an inner ' becomes '\''). */
export const shellCommand = (script: string) => `sed '${script.replaceAll("'", "'\\''")}'`;
