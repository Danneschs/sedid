// Types of sed.mjs, the Emscripten loader of GNU sed built by sed-wasm/build.sh (only the parts runSed uses).

/** Emscripten virtual file system. */
type FS = {
	writeFile: (path: string, data: string) => void;
	mkdir: (path: string) => void;
	chdir: (path: string) => void;
	readdir: (path: string) => string[];
	readFile: (path: string, options: { encoding: "utf8" }) => string;
	stat: (path: string) => { mode: number };
	isFile: (mode: number) => boolean;
	/** Replaces stdin/stdout/stderr with per-byte callbacks (null = keep the default). */
	init: (
		stdin: (() => number | null) | null,
		stdout: ((byte: number | null) => void) | null,
		stderr: ((byte: number | null) => void) | null,
	) => void;
};

/** One loaded sed instance. */
export type SedModule = {
	FS: FS;
	/** Environment of the program (getenv), set it in preRun. */
	ENV: Record<string, string>;
	/** Runs sed's main(); exit() inside sed throws an ExitStatus with `status`. */
	callMain: (args: string[]) => number;
};

/** Module options passed to the loader. */
type SedOptions = {
	/** argv[0], used as the prefix of error messages. */
	thisProgram?: string;
	printErr?: (line: string) => void;
	preRun?: ((module: SedModule) => void)[];
};

/** Loads a new sed instance. */
export default function createSed(options?: SedOptions): Promise<SedModule>;
