// English UI texts, the same shape as cs.ts (Texts); the examples use their own English input.
import type { Texts } from "./cs";
import type { RefExample } from "./guide/types";
import type { Command } from "./shared/sed/commands";

/** English plural: 1 step, 0 and 2+ steps. */
const plural = (n: number, one: string, many: string) => (n === 1 ? one : many);

/** Input of every lesson example. */
const INPUT = "the cat lies on the window\nthe dog sleeps on the sofa\nthe cat and the dog\n";

// Reference example per command (r, R, w, W and e have none), like cs.ts
const refExamples: Partial<Record<Command, RefExample>> = {
	s: { command: "sed 's/dog/fox/' input.txt", input: "a cat and a dog\n", output: "a cat and a fox\n" },
	y: { command: "sed 'y/abc/xyz/' input.txt", input: "abcabc\n", output: "xyzxyz\n" },
	a: { command: "sed '2a end' input.txt", input: "one\ntwo\nthree\n", output: "one\ntwo\nend\nthree\n" },
	i: { command: "sed '2i new' input.txt", input: "one\ntwo\nthree\n", output: "one\nnew\ntwo\nthree\n" },
	c: { command: "sed '2c new' input.txt", input: "one\ntwo\nthree\n", output: "one\nnew\nthree\n" },
	p: { command: "sed -n '2p' input.txt", input: "one\ntwo\nthree\n", output: "two\n" },
	P: { command: "sed -n 'N;P' input.txt", input: "one\ntwo\n", output: "one\n" },
	l: { command: "sed -n 'l' input.txt", input: "a\tb\n", output: "a\\tb$\n" },
	"=": { command: "sed -n '$=' input.txt", input: "one\ntwo\nthree\n", output: "3\n" },
	h: { command: "sed '1h;3g' input.txt", input: "a\nb\nc\n", output: "a\nb\na\n" },
	H: { command: "sed -n 'H;${x;s/\\n/,/g;p}' input.txt", input: "a\nb\nc\n", output: ",a,b,c\n" },
	g: { command: "sed '1h;3g' input.txt", input: "a\nb\nc\n", output: "a\nb\na\n" },
	G: { command: "sed G input.txt", input: "a\nb\n", output: "a\n\nb\n\n" },
	x: { command: "sed x input.txt", input: "a\nb\nc\n", output: "\na\nb\n" },
	n: { command: "sed 'n;d' input.txt", input: "1\n2\n3\n4\n", output: "1\n3\n" },
	N: { command: "sed 'N;s/\\n/ /' input.txt", input: "a\nb\n", output: "a b\n" },
	d: { command: "sed '2d' input.txt", input: "one\ntwo\nthree\n", output: "one\nthree\n" },
	D: { command: "sed '$!N;/^\\(.*\\)\\n\\1$/!P;D' input.txt", input: "a\na\nb\n", output: "a\nb\n" },
	q: { command: "sed '2q' input.txt", input: "one\ntwo\nthree\n", output: "one\ntwo\n" },
	Q: { command: "sed '2Q' input.txt", input: "one\ntwo\nthree\n", output: "one\n" },
	z: { command: "sed '2z' input.txt", input: "a\nb\nc\n", output: "a\n\nc\n" },
	b: { command: "sed '/b/b;s/$/!/' input.txt", input: "a\nb\nc\n", output: "a!\nb\nc!\n" },
	t: { command: "sed ':a;s/aa/a/;ta' input.txt", input: "aaaa\n", output: "a\n" },
	T: { command: "sed 's/x/y/;T;s/$/ ok/' input.txt", input: "x\nz\n", output: "y ok\nz\n" },
	":": { command: "sed ':a;N;$!ba;s/\\n/ /g' input.txt", input: "a\nb\nc\n", output: "a b c\n" },
	"{": { command: "sed -n '2,3{s/^/> /;p}' input.txt", input: "a\nb\nc\n", output: "> b\n> c\n" },
	"#": { command: "sed -e '# turns a into b' -e 's/a/b/' input.txt", input: "a\n", output: "b\n" },
};

/** All English UI texts. */
export const en: Texts = {
	brand: { mark: "SED", rest: "id" },

	lang: { label: "Language", cs: "CZ", en: "EN" },

	nav: {
		label: "App sections",
		guide: "SED Guide",
		debugger: "Debugger",
		puzzle: "Puzzle",
		share: "Share by link",
		about: "About",
		toLight: "Light mode",
		toDark: "Dark mode",
	},

	tour: {
		title: "App tour",
		close: "Close",
		text: "The tour highlights the parts of the app one by one and explains what they are for. It runs its own example: your files stay, only the terminal is cleared and the command you are stepping through closes.",
		scopes: {
			all: ["The whole app", "All parts, one after another."],
			debugger: ["Debugger", "The terminal, the files and stepping through a command."],
			puzzle: ["Puzzle", "Building a command from blocks."],
			guide: ["SED Guide", "Lessons, examples and the reference."],
		},
		offer: {
			title: "New here?",
			text: "A short tour shows you how SEDid works. Your files stay, only the terminal is cleared. You can find it later under the question mark in the top bar.",
			start: "Start the tour",
			dismiss: "Not now",
		},
		position: (n, total) => `${n} of ${total}`,
		skip: "End",
		back: "Back",
		next: "Next",
		done: "Done",
		command: "sed '/cat/{h;s/cat/dog/;G}' input.txt",
		finale: { before: "sed is hard", command: "s/hard/fun/", after: "sed is fun" },
		stops: {
			debuggerIntro: [
				"Debugger",
				"Now we are in the debugger. Here you run a sed command and go through it step by step.",
			],
			puzzleIntro: [
				"Puzzle",
				"Now we are in the puzzle. Here you build a script from blocks, with no syntax to remember.",
			],
			guideIntro: [
				"SED Guide",
				"Now we are in the guide. The lessons teach sed from the beginning, the reference reminds you of the syntax.",
			],
			sections: [
				"Three parts of the app",
				"The SED Guide teaches sed from the beginning, the Debugger shows a command step by step, and in the Puzzle you build a command from blocks.",
			],
			terminal: [
				"Terminal",
				"Type a sed command here as you would in a shell, Enter runs it. The up and down arrows bring back earlier commands, Tab completes a file name.",
			],
			files: [
				"Input files",
				"The text sed works on. You can edit it right here, open files from your computer, or rename a tab with a double click. The browser remembers the files.",
			],
			controls: [
				"Stepping",
				"The command has run and you can go through it: a step forward (F10), a step back (Shift+F10), the next cycle or the next breakpoint (F5). Playback steps by itself, the slider next to it sets the speed.",
			],
			timeline: [
				"The whole run",
				"The slider jumps to any step. Every piece is one cycle: sed processes one line of the input in it.",
			],
			step: [
				"Current step",
				"What sed has just done and what is in the pattern space and the hold space after it. The space that changed is marked.",
			],
			program: [
				"Program",
				"The whole script, every command on its own line and the patterns explained in words. A click to the left of a command or the F9 key adds a breakpoint.",
			],
			steps: [
				"Steps",
				"All steps grouped by cycle, the tags say what a step changed. A click on a step jumps to it. Outside the tour the panel starts collapsed.",
			],
			blocks: [
				"Block box",
				"Every sed command has its block, the color stands for a group of commands. Drag the blocks from here to the canvas.",
			],
			canvas: [
				"A script of blocks",
				"Blocks go one under another. A block with an address holds the commands that run only on the chosen lines. Delete a block with the Delete key or by dragging it to the bin.",
			],
			import: [
				"From a command to blocks",
				"Paste a finished sed command here and the puzzle turns it into blocks. What the blocks cannot express stays as custom code.",
			],
			result: [
				"The resulting command",
				"The command built from the blocks, checked by the real sed as you go. You can copy it, send it as a link or try it in the debugger.",
			],
			lessons: [
				"Lessons and reference",
				"The lessons go from the first command to jumps. Below them is the reference: options, addresses, commands and regular expressions.",
			],
			example: [
				"An example in a lesson",
				"Play it, or go through it step by step: the text moves between the input, the memory and the output. The buttons on the right open it in the puzzle or in the debugger.",
			],
			reference: [
				"Reference",
				"Every command has its syntax and a short explanation, most of them also an example with its input and output.",
			],
			tools: [
				"Settings and sharing",
				"The language, the light or dark mode, a link to your files with the command, this tour, and About with the keyboard shortcuts.",
			],
		},
	},

	placeholder: "Coming soon.",
	tryInDebugger: "Try in the debugger",
	toPuzzle: "Open in the puzzle",

	share: {
		text: "The link opens the debugger with your files and terminal log and runs your last command there. The data is in the link itself, nothing is sent to any server.",
		/** Under the link when the terminal log made it too long and was left out. */
		withoutLog: "The terminal log did not fit in the link; it carries only your files and the last command.",
		link: "Link to share",
		copy: "Copy",
		copied: "Copied",
		copyFailed: "The browser did not allow copying. Select the link and copy it by hand (Ctrl+C).",
		tooLarge: (mb: number) =>
			`The files are too large for a link: a link holds at most ${mb} MB of text. Make them smaller, or send them another way.`,
		opened: {
			tooLargeTitle: "The link is too large",
			tooLarge: (mb: number) =>
				`The data in the link has more than ${mb} MB when unpacked, so it was not opened. Here are your saved files.`,
		},
	},

	startFiles: [{ name: "input.txt", text: INPUT }],

	idle: {
		title: "Nothing has run yet",
		text: "Type a command into the terminal and press Enter. The steps, pattern space and hold space then show up here.",
	},

	terminal: {
		title: "Terminal",
		keys: "Enter runs · Shift+Enter new line · Tab completes",
		clear: "Clear",
		/** Copies the terminal as text; copied = its label after a copy. */
		copy: "Copy",
		copied: "Copied",
		example: "Type a sed command, e.g.: sed 's/cat/dog/' input.txt",
		prompt: "sed command",
		stepping: (step: number, total: number) => `step ${step} of ${total}`,
		refusals: {
			empty: "Empty command. Type a sed command.",
			unclosedQuote: "A closing quote is missing.",
			notSed: "Only sed runs here: the command must start with the word sed.",
			operator:
				"The terminal is not a shell: it does not support pipes, redirection, ;, &, parentheses or several commands in a row. Run one sed command.",
			variable:
				"The terminal does not expand shell variables ($…). Put the script in single quotes, e.g. sed 's/$/!/'.",
			expansion: "The terminal does not do shell expansions ($'…', ~, {a,b}). Put the script in single quotes.",
			trailingBackslash: "The command ends with a backslash, the continuation is missing.",
		},
		notices: {
			limit: (n: number) =>
				`sed stopped after ${n.toLocaleString("en")} ${plural(n, "step", "steps")} (step limit, probably an endless loop). You can go through the steps up to there.`,
			tooLarge: (n: number) =>
				`sed stopped after ${n.toLocaleString("en")} ${plural(n, "step", "steps")}: it printed too much data. You can go through the steps up to there.`,
			noInput:
				"sed read no input line, there is nothing to step through. Without a file name it gets empty input.",
		},
		shell: "SEDid has no shell: instead of the output of e commands there is a placeholder $(command).",
	},

	files: {
		title: "Input files",
		label: "Files",
		add: "File",
		open: "Open",
		lines: (n: number) => `${n} ${plural(n, "line", "lines")}`,
		empty: "empty",
		rename: "New file name",
		errors: {
			empty: "The name must not be empty.",
			slash: "The name must not contain / or be . or ..",
			taken: "A file with this name already exists.",
		},
	},

	opening: {
		title: "Open files",
		refused: "These files were not opened:",
		refusals: {
			tooLarge: (mb: number) => `larger than ${mb} MB`,
			unreadable: () => "the browser could not read them",
		},
		taken: "Files with these names are already open. Replace their contents?",
		replace: "Replace",
		keep: "Keep the current ones",
	},

	toolbar: {
		run: "Run",
		runKey: "Ctrl+Enter",
		running: "sed is running…",
		stepping: "Stepping",
		restart: "From the start",
		stepBack: "Step back",
		stepBackKey: "Shift+F10",
		step: "Step",
		stepKey: "F10",
		skipCycle: "Skip cycle",
		toBreakpoint: "Run to breakpoint",
		toBreakpointKey: "F5",
		playback: "Playback",
		play: "Play",
		pause: "Pause",
		speed: "Playback speed",
		speedValue: (n: number) => `${n} ${plural(n, "step", "steps")} per second`,
		cyclesHint: "Each section is one cycle: in it sed processes one line of input.",
	},

	optionLabels: {
		n: ["-n", "Do not print the pattern space at the end of a cycle"],
		E: ["-E", "Extended regular expressions"],
		s: ["-s", "Treat each file separately"],
		z: ["-z", "Lines separated by NUL"],
		posix: ["--posix", "Turn off GNU extensions"],
		i: ["-i", "Edit files in place"],
		sandbox: ["Safe mode", "Forbid the commands e, r and w"],
	},

	zones: { script: "Script", input: "Input", debugger: "Debugger", steps: "Steps" },

	panel: {
		collapse: (name: string) => `Collapse the ${name} panel`,
		expand: (name: string) => `Expand the ${name} panel`,
	},

	describe: {
		quote: (text: string) => `"${text}"`,
		text: (quoted: string) => `the text ${quoted}`,
		char: (quoted: string) => `the character ${quoted}`,
		empty: "empty text",
		any: "any character",
		newline: "a newline",
		start: "the line start",
		end: "the line end",
		atStart: " at the line start",
		atEnd: " at the line end",
		wholeLine: " as the whole line",
		firstChar: "the first character of the line",
		lastChar: "the last character of the line",
		then: ", then ",
		or: " or ",
		set: (items: string, negated: boolean) => (negated ? `one character except ${items}` : `one of ${items}`),
		classes: {
			digit: "a digit",
			alpha: "a letter",
			alnum: "a letter or digit",
			upper: "an uppercase letter",
			lower: "a lowercase letter",
			space: "a whitespace character",
			blank: "a space or tab",
			punct: "punctuation",
			xdigit: "a hex digit",
			cntrl: "a control character",
			graph: "a visible character",
			print: "a printable character",
		} as Partial<Record<string, string>>,
		escapes: {
			"\\b": "a word boundary",
			"\\B": "a place that is not a word boundary",
			"\\<": "a word start",
			"\\>": "a word end",
			"\\w": "a word character",
			"\\W": "a non-word character",
			"\\s": "a whitespace character",
			"\\S": "a non-whitespace character",
			"\\`": "the start of the text",
			"\\'": "the end of the text",
		} as Partial<Record<string, string>>,
		repeat: (what: string, min: number, max: number | null) =>
			max === null
				? min === 0
					? `${what} (any number of times, even none)`
					: min === 1
						? `${what} (once or more)`
						: `${what} (at least ${min} times)`
				: min === 0 && max === 1
					? `${what} (optional)`
					: min === max
						? `${what} (${min} times)`
						: `${what} (${min} to ${max} times)`,
		group: (n: number, inner: string) => `group ${n} (${inner})`,
		backref: (n: number) => `the same as group ${n}`,
		lastRegex: "a match of the last regex used",
		subst: (what: string, change: string, broken: boolean) => `${what}${broken ? "\n" : " "}is ${change}`,
		remove: "deleted",
		replaceText: (quoted: string) => `replaced with ${quoted}`,
		replaceParts: (list: string) => `replaced with: ${list}`,
		plus: " + ",
		match: "the whole match",
		groupRef: (n: number) => `group ${n}`,
		icase: " ignoring case",
		first: " (first match on the line only)",
		every: " (every match)",
		nth: (n: number) => ` (match ${n} only)`,
		nthOnward: (n: number) => ` (match ${n} and every later one)`,
		print: ", then the line is printed",
		address: (what: string, negated: boolean) => (negated ? `On lines without ${what}` : `On lines with ${what}`),
		translate: (from: string, to: string, pairs: string) => `The characters ${from} become ${to} (${pairs})`,
	},

	input: {
		placeholder: "Type the text sed should process.",
		addFile: "Add file",
		openFile: "Open files from the computer",
		removeFile: "Remove file",
		noFiles: "There is no file here yet.",
		size: (bytes: number) => `${bytes.toLocaleString("en")} B`,
	},

	hero: {
		readLine: (where: string | null) => (where ? `Line read (${where}):` : "Line read:"),
		stepOf: (step: number, total: number) => `Step ${step} of ${total}`,
		cycleOf: (cycle: number, total: number) => `cycle ${cycle} of ${total}`,
		line: (n: number) => `Line ${n}`,
		progress: "Stepping progress",
		read: (line: number) => `Line ${line} read into the pattern space.`,
		skipped: "the address does not match, the command is skipped.",
		noNextLine: {
			printed:
				"there is no next line, so sed prints the pattern space and ends the cycle. The rest of the script is not run.",
			silent: "there is no next line, so sed ends the cycle without printing. The rest of the script is not run.",
		},
		endCycle: "End of cycle.",
		/** Before what the current step printed (debugger step card). */
		printed: "Printed to the output:",
		changed: (pattern: boolean, hold: boolean) =>
			pattern && hold
				? " Both pattern space and hold space changed."
				: pattern
					? " The pattern space changed."
					: hold
						? " The hold space changed."
						: "",
	},

	program: {
		title: "Program",
		subtitle: "as sed parsed it",
		empty: "The program shows up after a run.",
		breakpoint: (code: string) => `Breakpoint at ${code}`,
		toEnd: "end",
		jump: (target: string) => `Jumps to ${target}`,
		breakpointKey: "F9",
		outcome: {
			tags: { replaced: "replaced", unchanged: "no change", skipped: "skipped" },
			skippedWhy: "the address does not match",
		},
	},

	state: {
		pattern: "Pattern space",
		hold: "Hold space",
		changed: "changed",
		empty: "empty",
	},

	output: {
		title: "Output",
		save: "Save the output as a file",
		download: "Download the output",
		nothingYet: "The output shows up after a run.",
		nothingToStep: "sed printed nothing up to this step.",
		nothingAtAll: "sed printed nothing.",
	},

	steps: {
		empty: "The steps show up after a run.",
		cycle: (n: number) => `Cycle ${n}`,
		count: (n: number) => `${n} ${plural(n, "step", "steps")}`,
		hiddenBefore: (n: number) => `${n} ${plural(n, "earlier step is not shown", "earlier steps are not shown")}`,
		hiddenAfter: (n: number) => `${n} ${plural(n, "later step is not shown", "later steps are not shown")}`,
		read: (line: number) => `Line ${line} read`,
		endCycle: "End of cycle",
		tags: { pattern: "pattern", hold: "hold", output: "output", skipped: "skipped" },
	},

	notices: {
		close: "Close",
		rerun: "Run again",
		text: {
			stale: "The input has changed since the run. The steps show the old run.",
			noStorage: "The browser did not allow storage. The app works, but nothing is saved.",
			linkCopied: "Link copied.",
			runFailed: "sed ended with an error:",
			outputSaved: "Output saved as the file output.txt.",
		},
	},

	about: {
		title: "About",
		close: "Close",
		text: [
			"The sed debugger shows step by step what sed does with each line of input: how the pattern space and hold space change, where jumps go and what gets printed.",
			"Inside runs the real GNU sed 4.9 compiled to WebAssembly. Scripts, inputs and files never leave the browser.",
			"Semester project for the course Formal Languages and Compilers.",
		],
		version: {
			official: (tag: string) => `Version ${tag}`,
			dev: "Development build (unofficial)",
		},
		shortcuts: "Keyboard shortcuts",
		toggleBreakpoint: "Breakpoint on the current program line",
		closeWindow: "Close the window",
		deletePiece: "Delete the selected piece in the puzzle",
		deleteKey: "Delete",
		license: {
			title: "License",
			text: "© 2026 Daniel Sibolerski, Jan Gabriel Feřstek. SEDid is free software under the GNU General Public License version 3 or later (GPL-3.0-or-later) and comes with no warranty. It contains a modified GNU sed 4.9 (© Free Software Foundation). The licenses of the libraries and fonts and the full GPL text are in the file licenses.txt.",
			licenses: "Licenses of libraries and fonts",
			source: "Source code (source.tar.gz)",
			repo: "Repository on GitHub",
			manual: ["The explanations of commands and regular expressions are based on the ", "GNU sed manual", "."],
		},
	},

	puzzle: {
		title: "Puzzle",
		close: "Close the puzzle",
		closeKey: "Esc",
		loading: "Loading the puzzle…",
		loadFailed: "The puzzle could not be loaded. Check your internet connection and reload the page.",
		palette: "Box of pieces",
		resizePalette: "Change the width of the box of pieces",
		settings: "Piece settings",
		noSelection: "Select a piece on the canvas to set it up here.",
		dropHere: "A piece fits here",
		flags: {
			g: "every match on the line",
			i: "ignore case",
			p: "print the line if replaced",
			m: "^ and $ at inner lines too",
			e: "run the result as a command",
			nth: "only the Nth match",
		},
		jumpToEnd: "to the end of the script",
		/** Checkbox of an address block: the inner blocks run on every line except the addressed ones (!). */
		except: "except",
		result: "Resulting script",
		copy: "Copy command",
		copied: "Copied",
		copyFailed: "The browser did not allow copying. Select the command and copy it by hand (Ctrl+C).",
		copyLink: "Copy link",
		copyLinkFailed: "The browser did not allow copying. Copy the link by hand:",
		linkTooLarge: (mb: number) => `The command is too long for a link (over ${mb} MB).`,
		invalid: "sed does not accept this script:",
		options: { quiet: "do not print lines automatically", extended: "extended regular expressions" },
		import: {
			open: "From a sed command…",
			label: "sed command or script",
			submit: "Turn into blocks",
			cancel: "Cancel",
			option: (option: string) => `The puzzle cannot set the option ${option}.`,
			noScript: "The command has no script.",
			brokenLink: "The puzzle link is broken or too large.",
			dropped: (options: string) =>
				`Left out: ${options} (they do not change the blocks; add them to the command by hand).`,
		},
		extras: {
			line: {
				name: "On line",
				explain: "the blocks inside run only on the line with this number",
				number: "Number",
			},
			range: {
				name: "On lines",
				explain: "the blocks inside run on the lines from–to ($ is the last line)",
				from: "From",
				to: "To",
			},
			pattern: {
				name: "On lines matching",
				explain: "the blocks inside run only on lines where the pattern is found",
				pattern: "Pattern",
			},
			last: { name: "On the last line", explain: "the blocks inside run only on the last line" },
			raw: {
				name: "Custom code",
				explain: "a piece of the script that blocks cannot express; written as it is",
				code: "Code",
			},
		},
		up: "Up",
		down: "Down",
		duplicate: "Duplicate",
		remove: "Delete",
		groups: {
			edit: "Editing",
			print: "Printing",
			hold: "Hold space",
			flow: "Flow",
			jump: "Jumps",
			file: "Files",
			struct: "Structure",
		},
	},

	commands: {
		s: ["Substitute", "replaces text matching a pattern."],
		y: ["Transliterate", "replaces each character from the first set with the matching one from the second."],
		a: ["Append", "prints text after the current line at the end of the cycle."],
		i: ["Insert", "prints text before the current line right away."],
		c: ["Change", "deletes the pattern space and prints text instead."],
		p: ["Print", "prints the pattern space."],
		P: ["Print first line", "prints the pattern space up to the first newline."],
		l: ["Print visibly", "prints the pattern space with non-printable characters made visible."],
		"=": ["Line number", "prints the number of the current input line."],
		F: ["File name", "prints the name of the current input file."],
		h: ["Copy to hold", "copies the pattern space into the hold space."],
		H: ["Append to hold", "appends a newline and the pattern space to the hold space."],
		g: ["Copy from hold", "replaces the pattern space with the hold space."],
		G: ["Append from hold", "appends a newline and the hold space to the pattern space."],
		x: ["Exchange", "swaps the pattern space and the hold space."],
		n: ["Next line", "prints the pattern space (without -n) and reads the next line into it."],
		N: ["Append next line", "appends a newline and the next input line to the pattern space."],
		d: ["Delete, next cycle", "deletes the pattern space and starts the next cycle."],
		D: [
			"Delete first line",
			"deletes the pattern space up to the first newline and restarts the cycle with the rest.",
		],
		q: ["Quit", "prints the pattern space (without -n) and quits."],
		Q: ["Quit silently", "quits without printing the pattern space."],
		z: ["Zap", "empties the pattern space."],
		b: ["Branch", "jumps to a label, without a label to the end of the script."],
		t: ["Branch if substituted", "jumps if a substitution was made since the line was read."],
		T: ["Branch if not substituted", "jumps if no substitution was made since the line was read."],
		":": ["Label", "marks a place jumps can go to."],
		r: ["Read file", "prints the file's contents at the end of the cycle."],
		R: ["Read file line", "prints the file's next line at the end of the cycle."],
		w: ["Write to file", "writes the pattern space to a file."],
		W: ["Write first line", "writes the pattern space up to the first newline to a file."],
		e: [
			"Execute",
			"would run a command in a shell and insert its output; SEDid has no shell, it inserts $(command) instead.",
		],
		"{": ["Block", "runs the commands inside only on the selected lines."],
		"#": ["Comment", "a note for people, sed skips it."],
		v: ["Version check", "does nothing; fails if sed does not support GNU extensions."],
	},
	debugCommands: {
		"}": ["End of block", "closes a block of commands."],
	},
	argLabels: {
		s: { pattern: "Pattern", replacement: "Replacement", flags: "Flags" },
		y: { source: "Characters", target: "Replace with" },
		a: { text: "Text" },
		i: { text: "Text" },
		c: { text: "Text" },
		l: { width: "Line length" },
		q: { exitCode: "Exit code" },
		Q: { exitCode: "Exit code" },
		b: { label: "Label" },
		t: { label: "Label" },
		T: { label: "Label" },
		":": { name: "Name" },
		r: { file: "File" },
		R: { file: "File" },
		w: { file: "File" },
		W: { file: "File" },
		e: { command: "Command" },
		"#": { text: "Text" },
		v: { version: "Version" },
	},

	guide: {
		exampleFile: "input.txt",
		menu: { lessons: "Lessons", reference: "Reference", toggle: "Contents" },
		lessonOf: (n: number, total: number) => `Lesson ${n} of ${total}`,
		next: (title: string) => `Next: ${title}`,
		player: {
			command: "Command",
			program: "Script",
			input: "Input",
			output: "Output",
			start: "sed has not read anything yet.",
			endPrinted: "End of cycle: sed prints the pattern space to the output.",
			endSilent: "End of cycle: nothing is printed.",
			first: "To the start",
			prev: "Step back",
			play: "Play",
			pause: "Pause",
			next: "Step",
			failed: "The example could not be run.",
		},
		remember: "Remember",
		topics: {
			prepinace: "Running and options",
			adresy: "Addresses",
			prikazy: "Commands",
			s: "The s command and flags",
			regex: "Regular expressions",
		},
		lessons: [
			{
				title: "How sed reads input",
				blocks: [
					"sed does not read a file all at once. It takes it line by line and runs the whole script on each line. One such pass is called a **cycle**. The line being worked on sits in the **pattern space**, sed's working memory.",
					"A command is written as `sed 'script' file`. The script is in single quotes so the shell passes it to sed unchanged. In the example the script has a single command: `s/cat/dog/` finds the text “cat” in the pattern space and replaces it with “dog”. Play it and watch what happens to each line. Text a command removes from the pattern space is struck through and new text is green.",
					{ example: { command: "sed 's/cat/dog/' input.txt", input: INPUT } },
					"Every cycle goes the same way: sed reads a line into the pattern space, runs the script's commands on it and prints the pattern space at the end of the cycle. Then it reads the next line. The file `input.txt` does not change, the result only goes to the output.",
					{
						remember:
							"At the end of every cycle sed prints the pattern space by itself. That is why lines the script did not change show up in the output too.",
					},
				],
			},
			{
				title: "Printing and `-n`",
				blocks: [
					"Printing at the end of the cycle is not the only way to the output. The command `p` prints the pattern space right away, in the middle of the cycle. Each line then shows up twice: once thanks to `p` and again at the end of the cycle.",
					{ example: { command: "sed p input.txt", input: INPUT } },
					"The option `-n` turns off printing at the end of the cycle. Only what commands print goes to the output then. In the second example `p` is preceded by `/dog/`. That is an **address**: the command runs only on lines where “dog” is found. The next lesson is about addresses.",
					{ example: { command: "sed -n '/dog/p' input.txt", input: INPUT } },
					"Other commands print too. `=` prints the number of the current line on a line of its own. `l` prints the pattern space so that invisible characters show as well: a tab as `\\t` and the end of the line as `$`. Letters outside ASCII show as octal byte codes, `é` for example as `\\303\\251`.",
					{
						remember:
							"`p` prints the pattern space right away. `-n` turns off printing at the end of the cycle. Together, `-n` and `p` (`sed -n '/pattern/p'`) print only the lines with the pattern, much like `grep`.",
					},
				],
			},
			{
				title: "Addresses",
				blocks: [
					"Without an address a command runs on every line. An **address** before the command limits it to some lines. The simplest address is a line number: `2d` deletes the second line. The command `d` deletes the pattern space and starts the next cycle right away, so the deleted line is not printed. More on it in lesson 5.",
					{ example: { command: "sed 2d input.txt", input: INPUT } },
					"More addresses: `$` is the last line and `/pattern/` are the lines where the pattern is found. Two addresses separated by a comma form a **range**. `2,3` applies from the second to the third line, `/cat/,/dog/` from a line with the word “cat” to the nearest following line with the word “dog”.",
					"An exclamation mark after the address inverts the selection: `/cat/!d` deletes all lines where “cat” is **not** found. On a line with a cat the address `/cat/!` does not match and sed skips `d`; in the player its chip is dimmed. The output is the same as in the first example, but a different address picks the lines.",
					{ example: { command: "sed '/cat/!d' input.txt", input: INPUT } },
					{
						remember:
							"An address selects lines: a number, `$`, `/pattern/` or a range `a,b`. `!` inverts the selection. A command without an address applies to all lines.",
					},
				],
			},
			{
				title: "Substitution `s`",
				blocks: [
					"The command `s/pattern/replacement/` searches the pattern space for a **regular expression** and replaces the first text found. **Flags** are written after the last slash. The flag `g` replaces all occurrences on the line; without it only the first “a” would change.",
					{ example: { command: "sed 's/a/A/g' input.txt", input: INPUT } },
					"In the replacement `&` means the whole text found: `s/dog/[&]/` turns “dog” into “[dog]”. sed remembers the parts of the pattern in parentheses, and `\\1` to `\\9` bring them back in the replacement, numbered by the order of the parentheses.",
					"The option `-E` turns on extended regular expressions. In them parentheses and `+` are special characters even without a backslash; the default syntax would need `\\(`, `\\)` and `\\+`. The expression `[^ ]+` is one or more characters that are not a space, that is, one word. The example swaps the first two words of each line. The player highlights only the characters that changed, not the whole match, so only the word in its new place lights up green.",
					{ example: { command: "sed -E 's/([^ ]+) ([^ ]+)/\\2 \\1/' input.txt", input: INPUT } },
					{
						remember:
							"`s/pattern/replacement/` replaces the first match, with the flag `g` all of them. In the replacement `&` is the whole text found and `\\1` the text from the first parentheses.",
					},
				],
			},
			{
				title: "Deleting and editing text",
				blocks: [
					"You already know the command `d` from the lesson on addresses. It deletes the pattern space and starts the next cycle: the rest of the script is not run for that line and nothing is printed at the end of the cycle.",
					"The commands `i`, `a` and `c` print their own text, the one written after them. `i` prints it right away, that is, before the current line. `a` prints it only at the end of the cycle, after the line. `c` deletes the pattern space and prints the text instead of the line. That text is never in the pattern space. That is why in the player the text of `i` and `c` flies to the output from the command's chip.",
					{ example: { command: "sed '1i Animals:' input.txt", input: INPUT } },
					"GNU sed lets you write the text right after the command, like `1i Animals:` here. By the POSIX standard a backslash follows `i` and the text goes on the next line. Hence the backslash in the chip `1 i\\Animals:`.",
					"The command `y/ao/AO/` transliterates characters: every `a` to `A` and every `o` to `O`. Both sets must have the same number of characters. Unlike `s`, `y` knows no regular expressions or flags and always changes all occurrences.",
					{ example: { command: "sed 'y/ao/AO/' input.txt", input: INPUT } },
					{
						remember:
							"`d` deletes the line and ends the cycle. `i` prints text before the line, `a` after it, `c` instead of it. `y` rewrites single characters.",
					},
				],
			},
			{
				title: "Several lines at once",
				blocks: [
					"So far the pattern space always held one line. The command `N` appends a newline and the next input line to it, so sed works with two lines at once. In the player a newline inside the pattern space is marked ↵; in a pattern `\\n` finds it.",
					{ example: { command: "sed 'N;s/\\n/ + /' input.txt", input: INPUT } },
					"In the second cycle only the third line is left and `N` has nothing to append. At that point GNU sed prints the pattern space and quits; the rest of the script is not run.",
					"Lowercase `n` works differently: it prints the pattern space (without `-n`) and replaces it with the next line. The example `n;d` thus prints the first line, deletes the second and prints the third again. Then `n` has nothing to read and sed quits. The odd lines remain.",
					{ example: { command: "sed 'n;d' input.txt", input: INPUT } },
					"`P` and `D` work with several lines too. `P` prints the pattern space only up to the first newline. `D` deletes it up to the first newline and starts a new cycle with the rest, without reading the next line. When there is no newline in the pattern space, `D` acts like `d`.",
					{
						remember:
							"`N` adds the next line to the pattern space, `n` prints the pattern space and swaps it for the next line. A newline inside the pattern space is `\\n`. `P` and `D` work only with the first line of the pattern space.",
					},
				],
			},
			{
				title: "Hold space",
				blocks: [
					"The pattern space is overwritten by the next line every cycle. What sed needs to remember longer it stores in a second memory, the **hold space**. It starts empty and does not change or print by itself; only commands change it.",
					"`h` copies the pattern space into the hold space, `H` appends it to the end of the hold space after a newline. The other way round work `g`, which replaces the pattern space with the hold space, and `G`, which appends the hold space after the pattern space. `x` swaps the two memories. Watch out: after the first `H` the hold space starts with an empty line.",
					"The example prints the file backwards. `1!G` appends the lines collected so far on every line except the first (on the first the hold space is still empty and `G` would add just an empty line). `h` stores the result in the hold space and `$!d` deletes the pattern space on every line but the last. On the last line the pattern space thus holds all lines reversed and is printed at the end of the cycle.",
					{ example: { command: "sed '1!G;h;$!d' input.txt", input: INPUT } },
					{
						remember:
							"The hold space is a spare memory that survives the end of a cycle. Lowercase letters (`h`, `g`) overwrite, uppercase (`H`, `G`) append after a newline. `x` swaps the two memories.",
					},
				],
			},
			{
				title: "Jumps and loops",
				blocks: [
					"sed runs the script from top to bottom. Jumps change that: `:a` marks a place in the script (a **label** named `a`) and `b a` jumps to it. A plain `b` without a name jumps to the end of the script, where the cycle ends as usual, printing included.",
					"A jump back makes a loop. The first example joins all lines into one: `N` appends the next line and `$!ba` jumps back to `:a` until the last line is reached. The whole input thus goes through a single cycle and finally `s/\\n/, /g` replaces the line ends with commas.",
					{ example: { command: "sed ':a;N;$!ba;s/\\n/, /g' input.txt", input: INPUT } },
					"A jump to the end is handy for skipping the rest of the script. The second example adds “ !” to the end of lines without the word “dog”. On lines with a dog `/dog/b` jumps to the end, so `s/$/ !/` is not run.",
					{ example: { command: "sed '/dog/b;s/$/ !/' input.txt", input: INPUT } },
					"Conditional jumps depend on the `s` command. `t a` jumps only if a substitution was made since the line was read (or since the last `t` jump). `T a` jumps the other way, when none was made. For example `:a;s/([^()]*)//;ta` (without `-E` parentheses are ordinary characters) deletes parentheses with their contents as long as any are left, so `f(g(x))` becomes `f`. The flag `g` would not be enough for nested parentheses.",
					{
						remember:
							"`:a` marks a place, `b a` always jumps to it, `t a` only after a substitution and `T a` only without one. A jump without a name goes to the end of the script. A jump back makes a loop.",
					},
				],
			},
		],
		reference: {
			intro: {
				prepinace:
					"sed is run as `sed [options] script [files]`. Without files it reads standard input. The script is either the first argument or comes from the options `-e` and `-f`.",
				adresy: "An address says which lines a command runs on. Without an address it applies to all. An address (or a pair of addresses) may be followed by `!`, and the command then runs on the other lines.",
				prikazy:
					"Commands are split into groups like the pieces in the Puzzle. Each has its syntax, a short explanation and (except for file commands) an example: on the left a command reading `input.txt`, on the right what it prints. The end of a line is shown as ⏎ in both the input and the output.",
				s: "The form is `s/regex/replacement/flags`. The slash can be any other character, e.g. `s|/usr|/opt|`. To use that character inside, put a backslash before it.",
				regex: "sed knows two syntaxes. Basic (BRE) is the default, extended (ERE) is turned on by the option `-E`. In BRE the characters `+ ? { } ( ) |` are ordinary and become special only with a backslash; in ERE it is the other way round. In the table BRE is on the left, ERE in the middle.",
			},
			options: [
				[
					"-n",
					"The working line (pattern space) is not printed automatically. Only what `p` and similar commands say is printed.",
				],
				[
					"-e script",
					"Adds a script from the command line. Several `-e` are joined as if they were on separate lines.",
				],
				["-f file", "Reads the script from a file."],
				["-E, -r", "Uses extended regular expressions (ERE). Both options mean the same."],
				["-s", "Files are taken separately: line numbers start again and `$` is the last line of each file."],
				[
					"-i[suffix]",
					"Edits the files in place. With a suffix (`-i.bak`) a backup of the original file is kept. Also turns on `-s`.",
				],
				["-z", "Lines are separated by NUL instead of a newline."],
			],
			addresses: [
				["N", "Line number N."],
				["$", "The last line."],
				["/re/", "Lines where the pattern `re` finds something."],
				["\\%re%", "The same with another delimiter, handy for patterns with slashes: `\\%/usr%`."],
				[
					"first~step",
					"Every step-th line from first: `2~3` are lines 2, 5, 8, ... and `0~4` are 4, 8, 12, ...",
				],
				[
					"a1,a2",
					"A range from line `a1` to line `a2`. When `a2` lies before `a1` (e.g. `5,2`), only line `a1` is selected. If `a2` is a pattern, it is searched for only from the line after `a1`.",
				],
				["a1,+N", "Line `a1` and N lines after it."],
				[
					"a1,~N",
					"From line `a1` to the nearest line whose number is a multiple of N: `5,~4` are lines 5 to 8.",
				],
				[
					"0,/re/",
					"Like `1,/re/`, but the pattern is tried on line 1 already, so the range can end right there.",
				],
				["!", "After an address inverts the selection: `3!p` is every line except the third."],
				["/re/I", "The flag `I` ignores case."],
				[
					"/re/M",
					"The flag `M` is multiline mode: `^` and `$` match at the start and end of each line inside a multiline text.",
				],
			],
			sFlags: [
				["g", "Replaces all occurrences, not just the first."],
				[
					"N",
					"Replaces only the N-th occurrence. Together with `g` (`2g`) it replaces the N-th and all following.",
				],
				["p", "If a substitution was made, prints the line. Typically with `-n`."],
				[
					"w file",
					"If a substitution was made, writes the line to a file. The name reaches to the end of the line.",
				],
				["i, I", "Does not distinguish upper and lower case."],
				["m, M", "Multiline mode: `^` and `$` also match inside a multiline text."],
				["e", "The result is run as a shell command and its output replaces the line."],
			],
			sReplacement: [
				["&", "Inserts the whole text found."],
				["\\1 to \\9", "Inserts the text captured by the matching group `(…)` of the pattern."],
				["\\n", "A newline."],
				["\\L", "The following inserted text is lowercase, up to `\\E` or the end of the replacement."],
				["\\U", "The same in uppercase."],
				["\\l", "Only the next character is lowercase."],
				["\\u", "Only the next character is uppercase: `s/\\w\\+/\\u&/g` capitalizes every word."],
				["\\E", "Ends the effect of `\\L` or `\\U`."],
			],
			regex: [
				[".", ".", "Any single character."],
				[
					"*",
					"*",
					"The previous item any number of times, zero included. At the start of a BRE `*` is a plain asterisk.",
				],
				["^", "^", "Start of the line."],
				["$", "$", "End of the line."],
				[
					"[abc]",
					"[abc]",
					"One of the characters in the brackets. A range is written `[a-z]`; `]` as the first character in the brackets is a plain `]`.",
				],
				["[^abc]", "[^abc]", "Any character except those in the brackets."],
				["\\+", "+", "The previous item one or more times."],
				["\\?", "?", "The previous item zero or one time."],
				["\\{n,m\\}", "{n,m}", "The previous item n to m times. `\\{n\\}` alone is exactly n times."],
				[
					"\\(…\\)",
					"(…)",
					"A group. The captured text is `\\1` to `\\9` in the replacement and the back reference `\\1` in the pattern.",
				],
				["\\|", "|", "Alternative: either the expression on the left or the one on the right matches."],
				["\\.", "\\.", "A backslash before a special character makes it an ordinary one."],
				["\\w, \\W", "\\w, \\W", "A word character (letter, digit, underscore), or anything else."],
				["\\s, \\S", "\\s, \\S", "A whitespace character (space, tab, …), or anything else."],
				["\\b, \\B", "\\b, \\B", "A word boundary, or a place that is not one."],
				["\\<, \\>", "\\<, \\>", "Start of a word, or end of a word."],
				["\\n, \\t", "\\n, \\t", "A newline, or a tab."],
			],
			classes: [
				["[[:alpha:]]", "A letter."],
				["[[:digit:]]", "A digit."],
				["[[:alnum:]]", "A letter or digit."],
				["[[:upper:]]", "An uppercase letter."],
				["[[:lower:]]", "A lowercase letter."],
				["[[:space:]]", "Space, tab, newline and similar whitespace."],
				["[[:blank:]]", "Only space and tab."],
				["[[:punct:]]", "Punctuation and symbols."],
			],
			headings: {
				optionHead: ["Option", "What it does"],
				syntaxHead: ["Syntax", "Meaning"],
				regexHead: ["BRE", "ERE", "Meaning"],
				flags: "Flags",
				replacement: "In the replacement",
				classes: "Character classes (written inside square brackets, e.g. `[[:digit:]]`)",
			},
			syntax: {
				s: "s/pattern/replacement/flags",
				y: "y/source/target/",
				a: "a text",
				i: "i text",
				c: "c text",
				p: "p",
				P: "P",
				l: "l [width]",
				"=": "=",
				F: "F",
				h: "h",
				H: "H",
				g: "g",
				G: "G",
				x: "x",
				n: "n",
				N: "N",
				d: "d",
				D: "D",
				q: "q [code]",
				Q: "Q [code]",
				z: "z",
				b: "b [label]",
				t: "t [label]",
				T: "T [label]",
				":": ":label",
				r: "r file",
				R: "R file",
				w: "w file",
				W: "W file",
				e: "e [command]",
				"{": "{ commands }",
				"#": "# comment",
				v: "v [version]",
			},
			examples: refExamples,
			source: "Based on the GNU sed 4.9 manual, shortened and written in our own words.",
			sourceLink: "GNU sed manual",
		},
	},
};
