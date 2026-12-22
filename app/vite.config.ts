import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

/** SEDid's version as the About modal shows it: tag = an official build of a v* release, describe = git's name of the code. */
type Version = { tag: string | null; describe: string | null };

/** A release tag on its own, as the release workflow is triggered by (v0.2.0); not git describe's v0.2.0-5-gabc123. */
const TAG = /^v\d+(\.\d+)*$/;

/** git's output in the repo root, or null (no git, not a checkout, the command failed). */
function git(...args: string[]): string | null {
	try {
		return execFileSync("git", args, { cwd: "..", encoding: "utf8", stdio: ["ignore", "pipe", "ignore"] }).trim();
	} catch {
		return null;
	}
}

/**
 * The version of the code being built. Official (tag) only for a build of a clean checkout at a v* tag: the release
 * workflow names its tag in GITHUB_REF_*, elsewhere git says it. The dev server is always a development build.
 * Without git (a build from source.tar.gz) version.txt, which git archive fills in (export-subst), names the code;
 * edits made after unpacking cannot be seen there.
 */
function version(serve: boolean): Version {
	const describe = git("describe", "--tags", "--match", "v*", "--dirty", "--always");
	if (describe !== null) {
		if (serve) return { tag: null, describe };
		const ref = process.env.GITHUB_REF_TYPE === "tag" ? (process.env.GITHUB_REF_NAME ?? "") : "";
		const exact = git("describe", "--tags", "--exact-match", "--match", "v*", "HEAD");
		const clean = git("diff", "--quiet", "HEAD") !== null;
		const tag = TAG.test(ref) ? ref : exact !== null && TAG.test(exact) && clean ? exact : null;
		return { tag, describe };
	}
	let archived = "";
	try {
		archived = readFileSync("version.txt", "utf8").trim();
	} catch {
		// no version.txt either: nothing names this code
	}
	if (!archived || archived.startsWith("$Format")) return { tag: null, describe: null };
	return { tag: !serve && TAG.test(archived) ? archived : null, describe: archived };
}

// https://vite.dev/config/
export default defineConfig(({ command }) => ({
	plugins: [react()],
	// Relative asset URLs, so one build works in any folder of any server. Safe only because the routes live in the
	// hash (HashRouter): the page URL never goes below the app's folder.
	base: "./",
	define: { __SEDID_VERSION__: JSON.stringify(version(command === "serve")) },
	build: {
		// The puzzle's lazy chunk is ~810 kB, nearly all Blockly (with its Czech and English messages), which cannot be
		// split further; the limit sits just above it so a growing main chunk still warns.
		chunkSizeWarningLimit: 850,
	},
}));
