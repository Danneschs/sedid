// All UI texts in one place. The command table is shared by the debugger (hero, hints) and the puzzle.
import type { FileNameError, OpenRefusal, Outcome } from "./debugger/types";
import type { Lesson, RefExample, RefRow, RefTopic } from "./guide/types";
import type { Command, Group } from "./shared/sed/commands";
import type { ShellError } from "./shared/sed/shell";
import type { DebugCommand, SedFile } from "./shared/sed/types";
import type { StopId, TourScope } from "./tour/stops";

/** Czech plural: 1 krok, 2–4 kroky, 0 and 5+ kroků. */
function plural(n: number, one: string, few: string, many: string) {
	if (n === 1) return one;
	return n >= 2 && n <= 4 ? few : many;
}

// Commands only the debugger shows (the puzzle has no pieces for them), same shape as `commands`
const debugCommands: Record<Exclude<DebugCommand, Command>, [name: string, explain: string]> = {
	"}": ["Konec bloku", "uzavře blok příkazů."],
};

// Short name and "what the command does" (lowercase, written after a colon following the command code)
const commands: Record<Command, [name: string, explain: string]> = {
	s: ["Nahradit", "nahradí text odpovídající vzoru."],
	y: ["Přepsat znaky", "nahradí každý znak z první sady odpovídajícím znakem z druhé."],
	a: ["Přidat za", "na konci cyklu vypíše text za aktuálním řádkem."],
	i: ["Vložit před", "hned vypíše text před aktuálním řádkem."],
	c: ["Změnit", "smaže pattern space a místo něj vypíše text."],
	p: ["Vypsat", "vypíše pattern space."],
	P: ["Vypsat první řádek", "vypíše pattern space do prvního konce řádku."],
	l: ["Vypsat viditelně", "vypíše pattern space s viditelnými netisknutelnými znaky."],
	"=": ["Číslo řádku", "vypíše číslo aktuálního řádku vstupu."],
	F: ["Jméno souboru", "vypíše jméno aktuálního vstupního souboru."],
	h: ["Uložit do hold", "zkopíruje pattern space do hold space."],
	H: ["Přidat do hold", "připojí za hold space nový řádek a obsah pattern space."],
	g: ["Načíst z hold", "nahradí pattern space obsahem hold space."],
	G: ["Připojit z hold", "připojí za pattern space nový řádek a obsah hold space."],
	x: ["Prohodit", "prohodí pattern space a hold space."],
	n: ["Další řádek", "vypíše pattern space (bez -n) a načte do něj další řádek."],
	N: ["Přidat další řádek", "připojí za pattern space nový řádek a další řádek vstupu."],
	d: ["Smazat a další cyklus", "smaže pattern space a začne další cyklus."],
	D: ["Smazat první řádek", "smaže pattern space do prvního konce řádku a začne cyklus znovu se zbytkem."],
	q: ["Konec", "vypíše pattern space (bez -n) a skončí."],
	Q: ["Konec bez výpisu", "skončí bez vypsání pattern space."],
	z: ["Vyprázdnit", "vyprázdní pattern space."],
	b: ["Skočit", "skočí na návěští, bez návěští na konec skriptu."],
	t: ["Skočit po náhradě", "skočí, pokud od načtení řádku proběhla náhrada."],
	T: ["Skočit bez náhrady", "skočí, pokud od načtení řádku neproběhla žádná náhrada."],
	":": ["Návěští", "označí místo, kam mohou mířit skoky."],
	r: ["Vložit soubor", "na konci cyklu vypíše obsah souboru."],
	R: ["Vložit řádek souboru", "na konci cyklu vypíše další řádek souboru."],
	w: ["Zapsat do souboru", "zapíše pattern space do souboru."],
	W: ["Zapsat první řádek", "zapíše do souboru pattern space do prvního konce řádku."],
	e: [
		"Spustit příkaz",
		"spustil by příkaz v shellu a vložil jeho výstup; SEDid shell nemá, vloží místo něj $(příkaz).",
	],
	"{": ["Blok příkazů", "provede příkazy uvnitř jen na vybraných řádcích."],
	"#": ["Komentář", "poznámka pro lidi, sed ji přeskočí."],
	v: ["Kontrola verze", "nic nedělá; skončí chybou, pokud sed nepodporuje rozšíření GNU."],
};

// Parameter labels by param key (the keys of the puzzle block specs). Commands without parameters are missing.
const argLabels = {
	s: { pattern: "Hledaný vzor", replacement: "Náhrada", flags: "Příznaky" },
	y: { source: "Znaky", target: "Nahradit znaky" },
	a: { text: "Text" },
	i: { text: "Text" },
	c: { text: "Text" },
	l: { width: "Délka řádku" },
	q: { exitCode: "Návratový kód" },
	Q: { exitCode: "Návratový kód" },
	b: { label: "Návěští" },
	t: { label: "Návěští" },
	T: { label: "Návěští" },
	":": { name: "Název" },
	r: { file: "Soubor" },
	R: { file: "Soubor" },
	w: { file: "Soubor" },
	W: { file: "Soubor" },
	e: { command: "Příkaz" },
	"#": { text: "Text" },
	v: { version: "Verze" },
} satisfies Partial<Record<Command, Record<string, string>>>;

// Reference example per command (r, R, w, W and e have none); the type annotation makes a key that is not a command fail the build
const refExamples: Partial<Record<Command, RefExample>> = {
	s: { command: "sed 's/pes/kos/' vstup.txt", input: "kočka a pes\n", output: "kočka a kos\n" },
	y: { command: "sed 'y/abc/xyz/' vstup.txt", input: "abcabc\n", output: "xyzxyz\n" },
	a: {
		command: "sed '2a konec' vstup.txt",
		input: "jedna\ndva\ntři\n",
		output: "jedna\ndva\nkonec\ntři\n",
	},
	i: {
		command: "sed '2i nový' vstup.txt",
		input: "jedna\ndva\ntři\n",
		output: "jedna\nnový\ndva\ntři\n",
	},
	c: { command: "sed '2c nový' vstup.txt", input: "jedna\ndva\ntři\n", output: "jedna\nnový\ntři\n" },
	p: { command: "sed -n '2p' vstup.txt", input: "jedna\ndva\ntři\n", output: "dva\n" },
	P: { command: "sed -n 'N;P' vstup.txt", input: "jedna\ndva\n", output: "jedna\n" },
	l: { command: "sed -n 'l' vstup.txt", input: "a\tb\n", output: "a\\tb$\n" },
	"=": { command: "sed -n '$=' vstup.txt", input: "jedna\ndva\ntři\n", output: "3\n" },
	h: { command: "sed '1h;3g' vstup.txt", input: "a\nb\nc\n", output: "a\nb\na\n" },
	H: { command: "sed -n 'H;${x;s/\\n/,/g;p}' vstup.txt", input: "a\nb\nc\n", output: ",a,b,c\n" },
	g: { command: "sed '1h;3g' vstup.txt", input: "a\nb\nc\n", output: "a\nb\na\n" },
	G: { command: "sed G vstup.txt", input: "a\nb\n", output: "a\n\nb\n\n" },
	x: { command: "sed x vstup.txt", input: "a\nb\nc\n", output: "\na\nb\n" },
	n: { command: "sed 'n;d' vstup.txt", input: "1\n2\n3\n4\n", output: "1\n3\n" },
	N: { command: "sed 'N;s/\\n/ /' vstup.txt", input: "a\nb\n", output: "a b\n" },
	d: { command: "sed '2d' vstup.txt", input: "jedna\ndva\ntři\n", output: "jedna\ntři\n" },
	D: { command: "sed '$!N;/^\\(.*\\)\\n\\1$/!P;D' vstup.txt", input: "a\na\nb\n", output: "a\nb\n" },
	q: { command: "sed '2q' vstup.txt", input: "jedna\ndva\ntři\n", output: "jedna\ndva\n" },
	Q: { command: "sed '2Q' vstup.txt", input: "jedna\ndva\ntři\n", output: "jedna\n" },
	z: { command: "sed '2z' vstup.txt", input: "a\nb\nc\n", output: "a\n\nc\n" },
	b: { command: "sed '/b/b;s/$/!/' vstup.txt", input: "a\nb\nc\n", output: "a!\nb\nc!\n" },
	t: { command: "sed ':a;s/aa/a/;ta' vstup.txt", input: "aaaa\n", output: "a\n" },
	T: { command: "sed 's/x/y/;T;s/$/ ok/' vstup.txt", input: "x\nz\n", output: "y ok\nz\n" },
	":": { command: "sed ':a;N;$!ba;s/\\n/ /g' vstup.txt", input: "a\nb\nc\n", output: "a b c\n" },
	"{": { command: "sed -n '2,3{s/^/> /;p}' vstup.txt", input: "a\nb\nc\n", output: "> b\n> c\n" },
	"#": { command: "sed -e '# zamění a za b' -e 's/a/b/' vstup.txt", input: "a\n", output: "b\n" },
};

/** All Czech UI texts; en.ts has the same shape (Texts). StepTag (shared/sed/types.ts) derives from its keys. */
export const cs = {
	brand: { mark: "SED", rest: "id" },

	/** The language switch in the navbar; `cs`/`en` are the labels of the options. */
	lang: { label: "Jazyk", cs: "CZ", en: "EN" },

	nav: {
		label: "Sekce aplikace",
		guide: "Průvodce SEDem",
		debugger: "Debugger",
		puzzle: "Skládačka",
		share: "Sdílet odkazem",
		about: "O programu",
		/** The color scheme button: names the scheme a click switches to. */
		toLight: "Světlý režim",
		toDark: "Tmavý režim",
	},

	/** The tour of the app: the choice modal (navbar help icon), the offer on the first visit and the bubbles. */
	tour: {
		title: "Prohlídka aplikace",
		close: "Zavřít",
		text: "Prohlídka postupně zvýrazní části aplikace a vysvětlí, k čemu jsou. Běží na vlastní ukázce: tvoje soubory zůstanou, jen se vyprázdní terminál a zavře rozkrokovaný příkaz.",
		/** What the tour goes through: [name, what is in it]. */
		scopes: {
			all: ["Celá aplikace", "Všechny části za sebou."],
			debugger: ["Debugger", "Terminál, soubory a krokování příkazu."],
			puzzle: ["Skládačka", "Skládání příkazu z bloků."],
			guide: ["Průvodce SEDem", "Lekce, ukázky a příručka."],
		} satisfies Record<TourScope, [name: string, about: string]>,
		offer: {
			title: "Jsi tu poprvé?",
			text: "Krátká prohlídka ti ukáže, jak se SEDid ovládá. Soubory zůstanou, jen terminál se vyprázdní. Později ji najdeš pod otazníkem v horní liště.",
			start: "Spustit prohlídku",
			dismiss: "Teď ne",
		},
		position: (n: number, total: number) => `${n} z ${total}`,
		skip: "Ukončit",
		back: "Zpět",
		next: "Další",
		done: "Hotovo",
		/** The example of the tour; it runs on startFiles, and its step TOUR_STEP (tour/stops.ts) is the substitution. */
		command: "sed '/kočka/{h;s/kočka/pes/;G}' vstup.txt",
		/** The end of the tour, over the fireworks: a text, the substitution and what sed makes of it (tour.test.ts runs it). */
		finale: { before: "sed je těžký", command: "s/těžký/hračka/", after: "sed je hračka" },
		/** The bubble of every stop: [title, text]. */
		stops: {
			debuggerIntro: ["Debugger", "Teď jsme v debuggeru. Tady spustíš příkaz sed a projdeš ho krok po kroku."],
			puzzleIntro: [
				"Skládačka",
				"Teď jsme ve skládačce. Skript tu složíš z bloků a nemusíš si pamatovat zápis příkazů.",
			],
			guideIntro: [
				"Průvodce SEDem",
				"Teď jsme v průvodci. Lekce tě naučí sed od začátku, příručka připomene zápis.",
			],
			sections: [
				"Tři části aplikace",
				"Průvodce SEDem učí jazyk sed od začátku, Debugger ukazuje příkaz krok po kroku a ve Skládačce příkaz složíš z bloků.",
			],
			terminal: [
				"Terminál",
				"Sem napiš příkaz sed jako v systému, Enter ho spustí. Šipky nahoru a dolů vrací předchozí příkazy, Tab doplní jméno souboru.",
			],
			files: [
				"Vstupní soubory",
				"Text, se kterým sed pracuje. Můžeš ho rovnou upravit, otevřít soubory z počítače nebo záložku dvojklikem přejmenovat. Prohlížeč si soubory pamatuje.",
			],
			controls: [
				"Krokování",
				"Příkaz se spustil a dá se procházet: krok vpřed (F10), krok zpět (Shift+F10), další cyklus nebo další breakpoint (F5). Přehrávání krokuje samo, posuvník vedle něj mění rychlost.",
			],
			timeline: [
				"Celý běh",
				"Posuvníkem skočíš na kterýkoli krok. Každý úsek je jeden cyklus: sed v něm zpracuje jeden řádek vstupu.",
			],
			step: [
				"Aktuální krok",
				"Co sed právě udělal a co je potom v pattern space a hold space. Paměť, která se změnila, je označená.",
			],
			program: [
				"Program",
				"Celý skript, každý příkaz na vlastním řádku a vzory vysvětlené slovy. Kliknutím vlevo od příkazu nebo klávesou F9 přidáš breakpoint.",
			],
			steps: [
				"Kroky",
				"Seznam všech kroků po cyklech, štítky říkají, co se v kroku změnilo. Kliknutím na krok na něj skočíš. Jinak je panel na začátku sbalený.",
			],
			blocks: [
				"Nabídka bloků",
				"Každý příkaz sedu má svůj blok, barva znamená skupinu příkazů. Bloky se odsud přetahují na plochu.",
			],
			canvas: [
				"Skript z bloků",
				"Bloky se skládají pod sebe. Blok s adresou drží uvnitř příkazy, které platí jen pro vybrané řádky. Blok smažeš klávesou Delete nebo přetažením do koše.",
			],
			import: [
				"Z příkazu na bloky",
				"Tady vložíš hotový příkaz sed a skládačka ho převede na bloky. Co bloky neumí, zůstane jako vlastní kód.",
			],
			result: [
				"Výsledný příkaz",
				"Příkaz složený z bloků, průběžně ho kontroluje skutečný sed. Můžeš ho zkopírovat, poslat jako odkaz nebo vyzkoušet v debuggeru.",
			],
			lessons: [
				"Lekce a příručka",
				"Lekce vedou od prvního příkazu až po skoky. Pod nimi je příručka: přepínače, adresy, příkazy a regulární výrazy.",
			],
			example: [
				"Ukázka v lekci",
				"Přehraj ji, nebo ji projdi po krocích: text se přesouvá mezi vstupem, pamětí a výstupem. Tlačítka vpravo ji otevřou ve skládačce nebo v debuggeru.",
			],
			reference: [
				"Příručka",
				"U každého příkazu je zápis a krátké vysvětlení, u většiny i ukázka se vstupem a výstupem.",
			],
			tools: [
				"Nastavení a sdílení",
				"Jazyk, světlý nebo tmavý režim, odkaz na tvoje soubory s příkazem, tahle prohlídka a O programu s klávesovými zkratkami.",
			],
		} satisfies Record<StopId, [title: string, text: string]>,
	},

	placeholder: "Připravujeme.",
	/** The TryButton (guide examples, puzzle). */
	tryInDebugger: "Vyzkoušet v debuggeru",
	/** Opens a command (guide example, debugger run) in the puzzle as blocks. */
	toPuzzle: "Do skládačky",

	/** The share modal (navbar link icon). */
	share: {
		text: "Odkaz otevře debugger s tvými soubory a výpisem terminálu a spustí v něm poslední příkaz. Data jsou přímo v odkazu, na žádný server se neposílají.",
		/** Under the link when the terminal log made it too long and was left out. */
		withoutLog: "Výpis terminálu se do odkazu nevešel, odkaz nese jen soubory a poslední příkaz.",
		link: "Odkaz ke sdílení",
		copy: "Kopírovat",
		copied: "Zkopírováno",
		copyFailed: "Prohlížeč kopírování nedovolil. Označ odkaz a zkopíruj ho ručně (Ctrl+C).",
		/** Instead of the link when the tabs do not fit; mb = the limit. */
		tooLarge: (mb: number) =>
			`Soubory jsou na odkaz příliš velké: odkaz unese nejvýš ${mb} MB textu. Zmenši je, nebo je pošli jinak.`,
		/** The debugger's idle panel after opening a link over the limit. */
		opened: {
			tooLargeTitle: "Odkaz je příliš velký",
			tooLarge: (mb: number) =>
				`Data v odkazu mají po rozbalení víc než ${mb} MB, proto se neotevřela. Máš tu své uložené soubory.`,
		},
	},

	/** Tabs of the first visit, before any are saved; terminal.example runs on them. */
	startFiles: [
		{ name: "vstup.txt", text: "kočka leží na okně\npes spí na gauči\nkočka a pes\n" },
	] satisfies SedFile[],

	idle: {
		title: "Zatím nic neběželo",
		text: "Napiš příkaz do terminálu a stiskni Enter. Tady pak uvidíš kroky, pattern a hold space.",
	},

	terminal: {
		title: "Terminál",
		keys: "Enter spustí · Shift+Enter nový řádek · Tab doplní",
		/** The clear button; typing clear or cls does the same. */
		clear: "Vymazat",
		/** Copies the terminal as text; copied = its label after a copy. */
		copy: "Kopírovat",
		copied: "Zkopírováno",
		example: "Napiš příkaz sed, třeba: sed 's/kočka/pes/' vstup.txt",
		prompt: "Příkaz sed",
		stepping: (step: number, total: number) => `krok ${step} z ${total}`,
		// Why a line was not run (the terminal is not a shell)
		refusals: {
			empty: "Prázdný příkaz. Napiš příkaz sed.",
			unclosedQuote: "Chybí uzavírací apostrof nebo uvozovky.",
			notSed: "Tady se spouští jen sed: příkaz musí začínat slovem sed.",
			operator:
				"Terminál není shell: roury, přesměrování, ;, &, závorky ani víc příkazů za sebou nepodporuje. Spusť jeden příkaz sed.",
			variable: "Proměnné shellu ($…) terminál nerozvíjí. Dej skript do apostrofů, třeba sed 's/$/!/'.",
			expansion: "Rozvinutí shellu ($'…', ~, {a,b}) terminál neprovádí. Dej skript do apostrofů.",
			trailingBackslash: "Příkaz končí zpětným lomítkem, chybí pokračování.",
		} satisfies Record<ShellError, string>,
		// Muted line under a run; n = steps recorded
		notices: {
			limit: (n: number) =>
				`Sed zastaven po ${n.toLocaleString("cs")} ${plural(n, "kroku", "krocích", "krocích")} (limit kroků, asi nekonečná smyčka). Kroky do té doby si můžeš projít.`,
			tooLarge: (n: number) =>
				`Sed zastaven po ${n.toLocaleString("cs")} ${plural(n, "kroku", "krocích", "krocích")}: vypsal příliš mnoho dat. Kroky do té doby si můžeš projít.`,
			noInput: "Sed nenačetl žádný řádek vstupu, není co krokovat. Bez jména souboru dostane prázdný vstup.",
		},
		// Under a run with e commands or s///e
		shell: "SEDid nemá shell: místo výstupu příkazů e je zástupný text $(příkaz).",
	},

	files: {
		/** Title of the files panel. */
		title: "Vstupní soubory",
		label: "Soubory",
		add: "Soubor",
		open: "Otevřít",
		lines: (n: number) => `${n} ${plural(n, "řádek", "řádky", "řádků")}`,
		empty: "prázdný",
		rename: "Nové jméno souboru",
		// Why a new name was refused (shown under the tab)
		errors: {
			empty: "Jméno nesmí být prázdné.",
			slash: "Jméno nesmí obsahovat / ani být . nebo ..",
			taken: "Soubor s tímto jménem už existuje.",
		} satisfies Record<FileNameError, string>,
	},

	// Files opened from the computer: what was not read, and whether to replace tabs of the same name
	opening: {
		title: "Otevřít soubory",
		refused: "Tyto soubory se nenačetly:",
		refusals: {
			tooLarge: (mb: number) => `větší než ${mb} MB`,
			unreadable: () => "prohlížeč je nedokázal přečíst",
		} satisfies Record<OpenRefusal, (mb: number) => string>,
		taken: "Soubory s těmito jmény už jsou otevřené. Nahradit jejich obsah?",
		replace: "Nahradit",
		keep: "Ponechat původní",
	},

	toolbar: {
		run: "Spustit",
		runKey: "Ctrl+Enter",
		// On the run button while sed runs
		running: "Sed běží…",
		stepping: "Krokování",
		restart: "Od začátku",
		stepBack: "Krok zpět",
		stepBackKey: "Shift+F10",
		step: "Krok",
		stepKey: "F10",
		skipCycle: "Přeskoč cyklus",
		toBreakpoint: "Běž na breakpoint",
		toBreakpointKey: "F5",
		playback: "Přehrávání",
		play: "Přehrát",
		pause: "Pozastavit",
		speed: "Rychlost přehrávání",
		speedValue: (n: number) => `${n} ${plural(n, "krok", "kroky", "kroků")} za sekundu`,
		cyclesHint: "Každý úsek je jeden cyklus: sed v něm zpracuje jeden řádek vstupu.",
	},

	// [pill label, explanation]
	optionLabels: {
		n: ["-n", "Nevypisovat pattern space na konci cyklu"],
		E: ["-E", "Rozšířené regulární výrazy"],
		s: ["-s", "Každý soubor brát zvlášť"],
		z: ["-z", "Řádky oddělené znakem NUL"],
		posix: ["--posix", "Vypnout rozšíření GNU"],
		i: ["-i", "Upravit soubory na místě"],
		sandbox: ["Bezpečný režim", "Zakázat příkazy e, r a w"],
	},

	zones: { script: "Skript", input: "Vstup", debugger: "Debugger", steps: "Kroky" },

	/** The collapse toggle of a panel. */
	panel: {
		collapse: (name: string) => `Sbalit panel ${name}`,
		expand: (name: string) => `Rozbalit panel ${name}`,
	},

	/** Words of a command described in a sentence (shared/describeText composes them); a regex part is a noun phrase. */
	describe: {
		quote: (text: string) => `„${text}“`,
		text: (quoted: string) => `text ${quoted}`,
		char: (quoted: string) => `znak ${quoted}`,
		empty: "prázdný text",
		any: "libovolný znak",
		newline: "nový řádek",
		start: "začátek řádku",
		end: "konec řádku",
		atStart: " na začátku řádku",
		atEnd: " na konci řádku",
		wholeLine: " jako celý řádek",
		firstChar: "první znak řádku",
		lastChar: "poslední znak řádku",
		then: ", za ním ",
		or: " nebo ",
		set: (items: string, negated: boolean) => (negated ? `jeden znak kromě ${items}` : `jeden ze znaků ${items}`),
		classes: {
			digit: "číslice",
			alpha: "písmeno",
			alnum: "písmeno nebo číslice",
			upper: "velké písmeno",
			lower: "malé písmeno",
			space: "bílý znak",
			blank: "mezera nebo tabulátor",
			punct: "interpunkce",
			xdigit: "šestnáctková číslice",
			cntrl: "řídicí znak",
			graph: "viditelný znak",
			print: "tisknutelný znak",
		} as Partial<Record<string, string>>,
		/** GNU escapes in a regex, keyed as written. */
		escapes: {
			"\\b": "hranice slova",
			"\\B": "místo, kde není hranice slova",
			"\\<": "začátek slova",
			"\\>": "konec slova",
			"\\w": "znak slova",
			"\\W": "znak mimo slovo",
			"\\s": "bílý znak",
			"\\S": "jiný než bílý znak",
			"\\`": "začátek textu",
			"\\'": "konec textu",
		} as Partial<Record<string, string>>,
		repeat: (what: string, min: number, max: number | null) =>
			max === null
				? min === 0
					? `${what} (libovolněkrát, i vůbec)`
					: min === 1
						? `${what} (jednou nebo víckrát)`
						: `${what} (aspoň ${min}×)`
				: min === 0 && max === 1
					? `${what} (nepovinně)`
					: min === max
						? `${what} (${min}×)`
						: `${what} (${min} až ${max}×)`,
		group: (n: number, inner: string) => `skupina ${n} (${inner})`,
		backref: (n: number) => `totéž co skupina ${n}`,
		lastRegex: "shoda posledního použitého vzoru",
		/** broken: the regex phrase is long, what happens to it goes on the next line. */
		subst: (what: string, change: string, broken: boolean) => `${what}${broken ? "\n" : " "}se ${change}`,
		remove: "smaže",
		replaceText: (quoted: string) => `nahradí textem ${quoted}`,
		replaceParts: (list: string) => `nahradí tímto: ${list}`,
		plus: " + ",
		match: "celá shoda",
		groupRef: (n: number) => `skupina ${n}`,
		icase: " bez ohledu na velikost písmen",
		first: " (jen první výskyt na řádku)",
		every: " (všechny výskyty)",
		nth: (n: number) => ` (jen ${n}. výskyt)`,
		nthOnward: (n: number) => ` (od ${n}. výskytu dál)`,
		print: " a řádek se pak vypíše",
		address: (what: string, negated: boolean) =>
			negated ? `Na řádcích, kde není ${what}` : `Na řádcích, kde je ${what}`,
		translate: (from: string, to: string, pairs: string) => `Znaky ${from} se přepíšou na ${to} (${pairs})`,
	},

	input: {
		placeholder: "Napiš text, který má sed zpracovat.",
		addFile: "Přidat soubor",
		openFile: "Otevřít soubory z počítače",
		removeFile: "Odebrat soubor",
		noFiles: "Zatím tu není žádný soubor.",
		size: (bytes: number) => `${bytes.toLocaleString("cs")} B`,
	},

	hero: {
		/** The line the current cycle read (shown while the files panel is collapsed); where = "vstup.txt:2", or null. */
		readLine: (where: string | null) => (where ? `Načtený řádek (${where}):` : "Načtený řádek:"),
		stepOf: (step: number, total: number) => `Krok ${step} z ${total}`,
		cycleOf: (cycle: number, total: number) => `cyklus ${cycle} z ${total}`,
		line: (n: number) => `Řádek ${n}`,
		progress: "Postup krokováním",
		read: (line: number) => `Načten řádek ${line} do pattern space.`,
		skipped: "adresa nesedí, příkaz se přeskočí.",
		// n or N on the last line: no line to read, the cycle ends here (printed = sed printed the pattern space)
		noNextLine: {
			printed:
				"další řádek už není, sed proto vypíše pattern space a ukončí cyklus. Zbytek skriptu se neprovede.",
			silent: "další řádek už není, sed proto ukončí cyklus bez výpisu. Zbytek skriptu se neprovede.",
		},
		endCycle: "Konec cyklu.",
		/** Before what the current step printed (debugger step card). */
		printed: "Vypsáno na výstup:",
		changed: (pattern: boolean, hold: boolean): string =>
			pattern && hold
				? " Pattern space i hold space se změnily."
				: pattern
					? " Pattern space se změnil."
					: hold
						? " Hold space se změnil."
						: "",
	},

	program: {
		title: "Program",
		subtitle: "jak ho rozebral sed",
		empty: "Program se ukáže po spuštění.",
		breakpoint: (code: string) => `Breakpoint u ${code}`,
		toEnd: "konec",
		jump: (target: string) => `Skočí na ${target}`,
		breakpointKey: "F9",
		/** What an s did the last time it ran in the current cycle (under its row): a tag, after it `why` for skipped. */
		outcome: {
			tags: { replaced: "nahrazeno", unchanged: "beze změny", skipped: "přeskočen" } satisfies Record<
				Outcome["kind"],
				string
			>,
			skippedWhy: "adresa nesedí",
		},
	},

	state: {
		pattern: "Pattern space",
		hold: "Hold space",
		changed: "změněno",
		empty: "prázdný",
	},

	output: {
		title: "Výstup",
		save: "Uložit výstup jako soubor",
		download: "Stáhnout výstup",
		nothingYet: "Výstup se ukáže po spuštění.",
		nothingToStep: "Do tohoto kroku sed nic nevypsal.",
		nothingAtAll: "Sed nic nevypsal.",
	},

	steps: {
		empty: "Kroky se objeví po spuštění.",
		cycle: (n: number) => `Cyklus ${n}`,
		count: (n: number) => `${n} ${plural(n, "krok", "kroky", "kroků")}`,
		hiddenBefore: (n: number) =>
			`${n} ${plural(n, "dřívější krok není zobrazen", "dřívější kroky nejsou zobrazeny", "dřívějších kroků není zobrazeno")}`,
		hiddenAfter: (n: number) =>
			`${n} ${plural(n, "další krok není zobrazen", "další kroky nejsou zobrazeny", "dalších kroků není zobrazeno")}`,
		read: (line: number) => `Načten řádek ${line}`,
		endCycle: "Konec cyklu",
		tags: { pattern: "pattern", hold: "hold", output: "výstup", skipped: "přeskočen" },
	},

	notices: {
		close: "Zavřít",
		rerun: "Spustit znovu",
		text: {
			stale: "Vstup se od spuštění změnil. Kroky ukazují starý běh.",
			noStorage: "Prohlížeč nedovolil úložiště. Aplikace funguje, ale nic se neuloží.",
			linkCopied: "Odkaz zkopírován.",
			runFailed: "Sed skončil s chybou:",
			outputSaved: "Výstup uložen jako soubor vystup.txt.",
		},
	},

	about: {
		title: "O programu",
		close: "Zavřít",
		text: [
			"Sed debugger ukazuje krok po kroku, co sed dělá s každým řádkem vstupu: jak se mění pattern space a hold space, kam skáčou skoky a co se vypisuje.",
			"Uvnitř běží skutečný GNU sed 4.9 přeložený do WebAssembly. Skripty, vstupy ani soubory neopouští prohlížeč.",
			"Semestrální práce z předmětu Formální jazyky a překladače.",
		],
		/** Which build runs: official = a release tag, dev = anything else (git's name of the code follows). */
		version: {
			official: (tag: string) => `Verze ${tag}`,
			dev: "Vývojová verze (neoficiální)",
		},
		shortcuts: "Klávesové zkratky",
		toggleBreakpoint: "Breakpoint na aktuálním řádku programu",
		closeWindow: "Zavřít okno",
		deletePiece: "Smazat vybraný dílek ve skládačce",
		deleteKey: "Delete",
		/** Licence notice the GPL asks an interactive program to show, with links to the licenses and the source. */
		license: {
			title: "Licence",
			text: "© 2026 Daniel Sibolerski, Jan Gabriel Feřstek. SEDid je svobodný software pod licencí GNU General Public License verze 3 nebo novější (GPL-3.0-or-later) a je poskytován bez jakékoli záruky. Obsahuje upravený GNU sed 4.9 (© Free Software Foundation). Licence knihoven, fontů a plný text GPL jsou v souboru licenses.txt.",
			licenses: "Licence knihoven a fontů",
			source: "Zdrojový kód (source.tar.gz)",
			repo: "Repozitář na GitHubu",
			/** The source of the explanations: text before the link, the link, the sentence's end. */
			manual: ["Vysvětlení příkazů a regulárních výrazů vychází z ", "manuálu GNU sedu", "."],
		},
	},

	puzzle: {
		title: "Skládačka",
		close: "Zavřít skládačku",
		closeKey: "Esc",
		/** While the puzzle's code (Blockly) downloads on first open. */
		loading: "Načítám skládačku…",
		loadFailed: "Skládačku se nepodařilo načíst. Zkontroluj připojení k internetu a obnov stránku.",
		palette: "Krabička dílků",
		resizePalette: "Změnit šířku krabičky dílků",
		settings: "Nastavení dílku",
		noSelection: "Vyber dílek na ploše a tady ho nastavíš.",
		dropHere: "Sem zapadne dílek",
		/** Flags in the flags popup of an s block; a pattern address offers i and m (written I, M). */
		flags: {
			g: "všechny výskyty na řádku",
			i: "nerozlišovat velká a malá písmena",
			p: "vypsat řádek, když se nahradilo",
			m: "^ a $ i u řádků uvnitř",
			e: "spustit výsledek jako příkaz",
			nth: "jen N-tý výskyt",
		},
		/** Jump target (b, t, T) without a label. */
		jumpToEnd: "na konec skriptu",
		/** Checkbox of an address block: the inner blocks run on every line except the addressed ones (!). */
		except: "kromě",
		result: "Výsledný skript",
		copy: "Kopírovat příkaz",
		copied: "Zkopírováno",
		copyFailed: "Prohlížeč kopírování nedovolil. Označ příkaz a zkopíruj ho ručně (Ctrl+C).",
		/** Copies a link that opens this puzzle with the same blocks. */
		copyLink: "Kopírovat odkaz",
		/** Before the link itself, shown for copying by hand. */
		copyLinkFailed: "Prohlížeč kopírování nedovolil. Zkopíruj odkaz ručně:",
		/** Why "Kopírovat odkaz" is off: the command does not fit in a link. */
		linkTooLarge: (mb: number) => `Příkaz je na odkaz příliš dlouhý (víc než ${mb} MB).`,
		/** Before sed's own message (English, from sed) when sed refuses the built script. */
		invalid: "Tento skript sed nepřijme:",
		/** sed options the puzzle sets, after their code (-n, -E). */
		options: { quiet: "nevypisovat řádky automaticky", extended: "rozšířené regulární výrazy" },
		/** Turning a sed command into blocks. */
		import: {
			open: "Z příkazu sed…",
			label: "Příkaz sed nebo skript",
			submit: "Převést na bloky",
			cancel: "Zrušit",
			/** The command has an option the puzzle cannot set. */
			option: (option: string) => `Volbu ${option} skládačka neumí.`,
			noScript: "V příkazu chybí skript.",
			/** A puzzle link (?p=) whose data cannot be read. */
			brokenLink: "Odkaz na skládačku je poškozený nebo příliš velký.",
			/** After a command turned into blocks: the options left out (-s, -u, --debug), comma-separated. */
			dropped: (options: string) => `Vynecháno: ${options} (na bloky nemají vliv, k příkazu je přidej ručně).`,
		},
		/** Blocks that are not one sed command (addresses, custom code): name, what they do (tooltip), field labels. */
		extras: {
			line: { name: "Na řádku", explain: "bloky uvnitř se spustí jen na řádku s tímto číslem", number: "Číslo" },
			range: {
				name: "Na řádcích",
				explain: "bloky uvnitř se spustí na řádcích od–do ($ je poslední řádek)",
				from: "Od",
				to: "Do",
			},
			pattern: {
				name: "Na řádcích se vzorem",
				explain: "bloky uvnitř se spustí jen na řádcích, kde se najde vzor",
				pattern: "Vzor",
			},
			last: { name: "Na posledním řádku", explain: "bloky uvnitř se spustí jen na posledním řádku" },
			raw: { name: "Vlastní kód", explain: "kus skriptu, který bloky neumí; zapíše se tak, jak je", code: "Kód" },
		},
		up: "Nahoru",
		down: "Dolů",
		duplicate: "Duplikovat",
		remove: "Smazat",
		groups: {
			edit: "Úpravy",
			print: "Výpis",
			hold: "Hold space",
			flow: "Tok",
			jump: "Skoky",
			file: "Soubory",
			struct: "Struktura",
		} satisfies Record<Group, string>,
	},

	commands,
	debugCommands,
	argLabels,

	guide: {
		/** The file every lesson and reference example reads. */
		exampleFile: "vstup.txt",
		menu: { lessons: "Lekce", reference: "Příručka", toggle: "Obsah" },
		lessonOf: (n: number, total: number) => `Lekce ${n} z ${total}`,
		next: (title: string) => `Další: ${title}`,
		player: {
			command: "Příkaz",
			program: "Skript",
			input: "Vstup",
			output: "Výstup",
			start: "sed zatím nic nenačetl.",
			endPrinted: "Konec cyklu: sed vypíše pattern space na výstup.",
			endSilent: "Konec cyklu: nic se nevypíše.",
			first: "Na začátek",
			prev: "Krok zpět",
			play: "Přehrát",
			pause: "Pozastavit",
			next: "Krok",
			failed: "Ukázku se nepodařilo spustit.",
		},
		remember: "Co si zapamatovat",
		topics: {
			prepinace: "Spuštění a přepínače",
			adresy: "Adresy",
			prikazy: "Příkazy",
			s: "Příkaz s a příznaky",
			regex: "Regulární výrazy",
		} satisfies Record<RefTopic, string>,
		lessons: [
			{
				title: "Jak sed čte vstup",
				blocks: [
					"sed nečte soubor celý najednou. Bere ho po řádcích a s každým řádkem projde celý skript. Jednomu takovému průchodu se říká **cyklus**. Řádek, se kterým se právě pracuje, leží v **pattern space**, pracovní paměti sedu.",
					"Příkaz se píše jako `sed 'skript' soubor`. Skript je v apostrofech, aby ho shell předal sedu beze změny. V příkladu má skript jediný příkaz: `s/kočka/pes/` najde v pattern space text „kočka“ a nahradí ho textem „pes“. Pusť si ho a sleduj, co se děje s každým řádkem. Text, který příkaz z pattern space odebere, se přeškrtne a nový text je zelený.",
					{
						example: {
							command: "sed 's/kočka/pes/' vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					"Každý cyklus proběhne stejně: sed načte řádek do pattern space, provede na něm příkazy skriptu a na konci cyklu pattern space vypíše. Pak načte další řádek. Soubor `vstup.txt` se přitom nemění, výsledek jde jen na výstup.",
					{
						remember:
							"Na konci každého cyklu sed vypíše pattern space sám od sebe. Proto se na výstupu objeví i řádky, které skript nezměnil.",
					},
				],
			},
			{
				title: "Výpis a `-n`",
				blocks: [
					"Výpis na konci cyklu není jediná cesta na výstup. Příkaz `p` vypíše pattern space hned, uprostřed cyklu. Každý řádek se tak objeví dvakrát: jednou díky `p` a podruhé na konci cyklu.",
					{
						example: {
							command: "sed p vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					"Přepínač `-n` vypne výpis na konci cyklu. Na výstup pak jde jen to, co vypíšou příkazy. Před `p` ve druhé ukázce stojí `/pes/`. To je **adresa**: příkaz se provede jen na řádcích, kde se najde „pes“. Adresám se věnuje další lekce.",
					{
						example: {
							command: "sed -n '/pes/p' vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					"Vypisovat umějí i další příkazy. `=` vypíše číslo aktuálního řádku na samostatný řádek. `l` vypíše pattern space tak, aby byly vidět i neviditelné znaky: tabulátor jako `\\t` a konec řádku jako `$`. Písmena s diakritikou ukáže jako osmičkové kódy bajtů, `č` třeba jako `\\304\\215`.",
					{
						remember:
							"`p` vypíše pattern space hned. `-n` vypne výpis na konci cyklu. Spojení `-n` a `p` (`sed -n '/vzor/p'`) proto vypíše jen řádky se vzorem, podobně jako `grep`.",
					},
				],
			},
			{
				title: "Adresy",
				blocks: [
					"Bez adresy se příkaz provede na každém řádku. **Adresa** před příkazem ho omezí jen na některé řádky. Nejjednodušší adresa je číslo řádku: `2d` smaže druhý řádek. Příkaz `d` smaže pattern space a hned začne další cyklus, takže se smazaný řádek nevypíše. Víc o něm v lekci 5.",
					{
						example: {
							command: "sed 2d vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					"Další adresy: `$` je poslední řádek a `/vzor/` jsou řádky, na kterých se vzor najde. Dvě adresy oddělené čárkou tvoří **rozsah**. `2,3` platí od druhého do třetího řádku, `/kočka/,/pes/` od řádku se slovem „kočka“ po nejbližší další řádek se slovem „pes“.",
					"Vykřičník za adresou výběr obrátí: `/kočka/!d` smaže všechny řádky, na kterých „kočka“ **není**. Na řádku s kočkou tedy adresa `/kočka/!` nesedí a sed `d` přeskočí, v přehrávači je jeho čip ztlumený. Výstup je stejný jako v první ukázce, řádky ale vybírá jiná adresa.",
					{
						example: {
							command: "sed '/kočka/!d' vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					{
						remember:
							"Adresa vybírá řádky: číslo, `$`, `/vzor/` nebo rozsah `a,b`. `!` výběr obrátí. Příkaz bez adresy platí pro všechny řádky.",
					},
				],
			},
			{
				title: "Nahrazování `s`",
				blocks: [
					"Příkaz `s/vzor/náhrada/` hledá v pattern space **regulární výraz** a první nalezený text nahradí. Za poslední lomítko se píšou **příznaky**. Příznak `g` nahradí všechny výskyty na řádku, bez něj by se změnilo jen první „a“.",
					{
						example: {
							command: "sed 's/a/A/g' vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					"V náhradě znamená `&` celý nalezený text: `s/pes/[&]/` udělá z „pes“ „[pes]“. Části vzoru v závorkách si sed zapamatuje a v náhradě je vrátí `\\1` až `\\9`, číslované podle pořadí závorek.",
					"Přepínač `-E` zapne rozšířené regulární výrazy. V nich jsou závorky a `+` zvláštní znaky i bez zpětného lomítka, ve výchozí syntaxi by se psalo `\\(`, `\\)` a `\\+`. Výraz `[^ ]+` je jeden nebo víc znaků, které nejsou mezera, tedy jedno slovo. Ukázka prohodí první dvě slova každého řádku. Přehrávač zvýrazní jen znaky, které se změnily, ne celou shodu vzoru, a tak zeleně svítí jen slovo na novém místě.",
					{
						example: {
							command: "sed -E 's/([^ ]+) ([^ ]+)/\\2 \\1/' vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					{
						remember:
							"`s/vzor/náhrada/` nahradí první shodu, s příznakem `g` všechny. V náhradě je `&` celý nalezený text a `\\1` text z první závorky.",
					},
				],
			},
			{
				title: "Mazání a úpravy textu",
				blocks: [
					"Příkaz `d` už znáš z lekce o adresách. Smaže pattern space a začne další cyklus: zbytek skriptu se pro ten řádek neprovede a na konci cyklu se nic nevypíše.",
					"Příkazy `i`, `a` a `c` vypisují vlastní text, který je za nimi. `i` ho vypíše hned, tedy před aktuálním řádkem. `a` ho vypíše až na konci cyklu, za řádkem. `c` smaže pattern space a místo řádku vypíše text. Ten text v pattern space nikdy není. Text příkazů `i` a `c` proto v přehrávači přiletí na výstup z čipu příkazu.",
					{
						example: {
							command: "sed '1i Zvířata:' vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					"GNU sed dovolí napsat text hned za příkaz, jako tady `1i Zvířata:`. Podle normy POSIX patří za `i` zpětné lomítko a text až na další řádek. Odtud je zpětné lomítko v čipu `1 i\\Zvířata:`.",
					"Příkaz `y/ao/AO/` přepíše znaky: každé `a` na `A` a každé `o` na `O`. Obě sady musí mít stejný počet znaků. Na rozdíl od `s` nezná `y` regulární výrazy ani příznaky a mění vždy všechny výskyty.",
					{
						example: {
							command: "sed 'y/ao/AO/' vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					{
						remember:
							"`d` smaže řádek a ukončí cyklus. `i` vypíše text před řádkem, `a` za ním, `c` místo něj. `y` přepisuje jednotlivé znaky.",
					},
				],
			},
			{
				title: "Víc řádků najednou",
				blocks: [
					"Zatím byl v pattern space vždy jeden řádek. Příkaz `N` k němu připojí znak nového řádku a další řádek vstupu, takže sed pracuje se dvěma řádky najednou. V přehrávači je nový řádek uvnitř pattern space označen ↵, ve vzoru ho najde `\\n`.",
					{
						example: {
							command: "sed 'N;s/\\n/ + /' vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					"Ve druhém cyklu zbyl jen třetí řádek a `N` už nemá co připojit. GNU sed v takové chvíli pattern space vypíše a skončí, zbytek skriptu se neprovede.",
					"Malé `n` funguje jinak: vypíše pattern space (bez `-n`) a nahradí ho dalším řádkem. Ukázka `n;d` tak první řádek vypíše, druhý smaže a třetí zase vypíše. Pak už `n` nemá co načíst a sed skončí. Zůstanou liché řádky.",
					{
						example: {
							command: "sed 'n;d' vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					"S více řádky pracují i `P` a `D`. `P` vypíše pattern space jen po první konec řádku. `D` ho po první konec řádku smaže a začne nový cyklus se zbytkem, aniž by načetl další řádek. Když v pattern space konec řádku není, chová se `D` jako `d`.",
					{
						remember:
							"`N` do pattern space další řádek přidá, `n` pattern space vypíše a vymění za další řádek. Konec řádku uvnitř pattern space je `\\n`. `P` a `D` pracují jen s prvním řádkem pattern space.",
					},
				],
			},
			{
				title: "Hold space",
				blocks: [
					"Pattern space se s každým cyklem přepíše dalším řádkem. Co si sed potřebuje pamatovat déle, uloží do druhé paměti, **hold space**. Na začátku je prázdný a sám se nemění ani nevypisuje, mění ho jen příkazy.",
					"`h` zkopíruje pattern space do hold space, `H` ho připojí na konec hold space za znak nového řádku. Opačným směrem fungují `g`, které nahradí pattern space obsahem hold space, a `G`, které hold space připojí za pattern space. `x` obě paměti prohodí. Pozor: po prvním `H` začíná hold space prázdným řádkem.",
					"Ukázka vypíše soubor pozpátku. `1!G` připojí na všech řádcích kromě prvního dosud nasbírané řádky (na prvním je hold space ještě prázdný a `G` by přidal jen prázdný řádek). `h` výsledek uloží do hold space a `$!d` smaže pattern space na všech řádcích kromě posledního. Na posledním řádku tak pattern space obsahuje všechny řádky obráceně a vypíše se na konci cyklu.",
					{
						example: {
							command: "sed '1!G;h;$!d' vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					{
						remember:
							"Hold space je odkládací paměť, která přežije konec cyklu. Malá písmena (`h`, `g`) obsah přepíšou, velká (`H`, `G`) připojí za znak nového řádku. `x` obě paměti prohodí.",
					},
				],
			},
			{
				title: "Skoky a smyčky",
				blocks: [
					"Sed provádí skript shora dolů. Skoky to mění: `:a` označí místo ve skriptu (**návěští** se jménem `a`) a `b a` na něj skočí. Samotné `b` bez jména skočí na konec skriptu, kde cyklus skončí jako obvykle, i s výpisem.",
					"Skokem zpátky vznikne smyčka. První ukázka spojí všechny řádky do jednoho: `N` připojí další řádek a `$!ba` skočí zpět na `:a`, dokud nejde o poslední řádek. Celý vstup tak projde jediným cyklem a nakonec `s/\\n/, /g` nahradí konce řádků čárkami.",
					{
						example: {
							command: "sed ':a;N;$!ba;s/\\n/, /g' vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					"Skok na konec se hodí k přeskočení zbytku skriptu. Druhá ukázka přidá „ !“ na konec řádků bez slova „pes“. Na řádcích se psem skočí `/pes/b` na konec, a `s/$/ !/` se tak neprovede.",
					{
						example: {
							command: "sed '/pes/b;s/$/ !/' vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					"Podmíněné skoky závisí na příkazu `s`. `t a` skočí, jen když od načtení řádku (nebo od posledního skoku `t`) proběhla nějaká náhrada. `T a` skočí naopak, když žádná neproběhla. Třeba `:a;s/([^()]*)//;ta` (bez `-E` jsou závorky obyčejné znaky) maže závorky i s obsahem, dokud nějaké zbývají, a z `f(g(x))` tak zbude `f`. Příznak `g` by na vnořené závorky nestačil.",
					{
						remember:
							"`:a` označí místo, `b a` na něj skočí vždy, `t a` jen po náhradě a `T a` jen bez ní. Skok bez jména vede na konec skriptu. Skokem zpět vznikne smyčka.",
					},
				],
			},
		] satisfies Lesson[],
		reference: {
			intro: {
				prepinace:
					"Sed se spouští jako `sed [přepínače] skript [soubory]`. Bez souborů čte standardní vstup. Skript je buď první argument, nebo ho dodají přepínače `-e` a `-f`.",
				adresy: "Adresa říká, na které řádky se příkaz provede. Bez adresy platí pro všechny. Za adresou (nebo dvojicí adres) může být `!`, a příkaz se pak provede na ostatních řádcích.",
				prikazy:
					"Příkazy jsou rozdělené do skupin stejně jako dílky ve Skládačce. U každého je zápis, krátké vysvětlení a (až na práci se soubory) příklad: vlevo příkaz, který čte `vstup.txt`, vpravo to, co vypíše. Konec řádku je ve vstupu i ve výstupu značen jako ⏎.",
				s: "Tvar je `s/regex/náhrada/příznaky`. Lomítko může být libovolný jiný znak, třeba `s|/usr|/opt|`. Chceš-li ten znak použít uvnitř, napiš před něj zpětné lomítko.",
				regex: "Sed zná dvě syntaxe. Základní (BRE) je výchozí, rozšířená (ERE) se zapíná přepínačem `-E`. V BRE jsou znaky `+ ? { } ( ) |` obyčejné a zvláštní se stanou až se zpětným lomítkem, v ERE je to naopak. V tabulce je vlevo BRE, uprostřed ERE.",
			} satisfies Record<RefTopic, string>,
			options: [
				[
					"-n",
					"Nevypisuje se automaticky pracovní řádek (pattern space). Vypíše se jen to, co řekne `p` a podobné příkazy.",
				],
				[
					"-e skript",
					"Přidá skript z příkazové řádky. Víc `-e` se spojí za sebe, jako by byly na samostatných řádcích.",
				],
				["-f soubor", "Načte skript ze souboru."],
				["-E, -r", "Používá rozšířené regulární výrazy (ERE). Oba přepínače znamenají totéž."],
				[
					"-s",
					"Soubory se berou každý zvlášť: čísla řádků začínají znovu a `$` je poslední řádek každého souboru.",
				],
				[
					"-i[přípona]",
					"Upraví soubory přímo na místě. Když přidáš příponu (`-i.bak`), zůstane záloha původního souboru. Zapíná také `-s`.",
				],
				["-z", "Řádky jsou odděleny znakem NUL místo nového řádku."],
			] satisfies RefRow[],
			addresses: [
				["N", "Řádek číslo N."],
				["$", "Poslední řádek."],
				["/re/", "Řádky, na kterých vzor `re` něco najde."],
				["\\%re%", "Totéž s jiným oddělovačem, hodí se pro vzory s lomítky: `\\%/usr%`."],
				[
					"první~krok",
					"Každý krok-tý řádek od prvního: `2~3` jsou řádky 2, 5, 8, ... a `0~4` jsou 4, 8, 12, ...",
				],
				[
					"a1,a2",
					"Rozsah od řádku `a1` po řádek `a2`. Když `a2` leží před `a1` (třeba `5,2`), vybere se jen řádek `a1`. Je-li `a2` vzor, hledá se až od řádku po `a1`.",
				],
				["a1,+N", "Řádek `a1` a N řádků za ním."],
				["a1,~N", "Od řádku `a1` po nejbližší řádek, jehož číslo je násobek N: `5,~4` jsou řádky 5 až 8."],
				["0,/re/", "Jako `1,/re/`, ale vzor se hledá už na řádku 1, takže rozsah může skončit hned tam."],
				["!", "Za adresou obrátí výběr: `3!p` je každý řádek kromě třetího."],
				["/re/I", "Příznak `I` ignoruje velikost písmen."],
				[
					"/re/M",
					"Příznak `M` je víceřádkový režim: `^` a `$` sedí na začátku a konci každého řádku uvnitř víceřádkového textu.",
				],
			] satisfies RefRow[],
			sFlags: [
				["g", "Nahradí všechny výskyty, ne jen první."],
				["N", "Nahradí jen N-tý výskyt. S `g` dohromady (`2g`) nahradí N-tý a všechny další."],
				["p", "Když došlo k nahrazení, vypíše řádek. Typicky s `-n`."],
				["w soubor", "Když došlo k nahrazení, zapíše řádek do souboru. Název sahá až do konce řádku."],
				["i, I", "Nerozlišuje velká a malá písmena."],
				["m, M", "Víceřádkový režim: `^` a `$` sedí i uvnitř víceřádkového textu."],
				["e", "Výsledek se spustí jako příkaz shellu a jeho výstup nahradí řádek."],
			] satisfies RefRow[],
			sReplacement: [
				["&", "Vloží celý nalezený text."],
				["\\1 až \\9", "Vloží text zachycený odpovídající skupinou `(…)` ze vzoru."],
				["\\n", "Nový řádek."],
				["\\L", "Další vložený text bude malými písmeny, až do `\\E` nebo konce náhrady."],
				["\\U", "Totéž velkými písmeny."],
				["\\l", "Jen příští znak bude malý."],
				["\\u", "Jen příští znak bude velký: `s/\\w\\+/\\u&/g` dá každému slovu velké písmeno."],
				["\\E", "Ukončí účinek `\\L` nebo `\\U`."],
			] satisfies RefRow[],
			regex: [
				[".", ".", "Libovolný jeden znak."],
				["*", "*", "Předchozí věc libovolněkrát, i nulakrát. Na začátku BRE výrazu je `*` obyčejná hvězdička."],
				["^", "^", "Začátek řádku."],
				["$", "$", "Konec řádku."],
				[
					"[abc]",
					"[abc]",
					"Jeden ze znaků v závorce. Rozsah se píše `[a-z]`, `]` jako první znak v závorce je obyčejné `]`.",
				],
				["[^abc]", "[^abc]", "Jakýkoli znak mimo ty v závorce."],
				["\\+", "+", "Předchozí věc jednou nebo vícekrát."],
				["\\?", "?", "Předchozí věc nula nebo jednou."],
				["\\{n,m\\}", "{n,m}", "Předchozí věc od n do m krát. Samotné `\\{n\\}` je přesně n krát."],
				[
					"\\(…\\)",
					"(…)",
					"Skupina. Zachycený text je v náhradě jako `\\1` až `\\9` a ve vzoru jako zpětný odkaz `\\1`.",
				],
				["\\|", "|", "Alternativa: sedí buď výraz vlevo, nebo vpravo."],
				["\\.", "\\.", "Zpětné lomítko před zvláštním znakem z něj udělá obyčejný znak."],
				["\\w, \\W", "\\w, \\W", "Znak slova (písmeno, číslice, podtržítko), resp. cokoli jiného."],
				["\\s, \\S", "\\s, \\S", "Bílý znak (mezera, tabulátor, …), resp. cokoli jiného."],
				["\\b, \\B", "\\b, \\B", "Hranice slova, resp. místo, které hranicí není."],
				["\\<, \\>", "\\<, \\>", "Začátek slova, resp. konec slova."],
				["\\n, \\t", "\\n, \\t", "Nový řádek, resp. tabulátor."],
			] satisfies [string, string, string][],
			classes: [
				["[[:alpha:]]", "Písmeno."],
				["[[:digit:]]", "Číslice."],
				["[[:alnum:]]", "Písmeno nebo číslice."],
				["[[:upper:]]", "Velké písmeno."],
				["[[:lower:]]", "Malé písmeno."],
				["[[:space:]]", "Mezera, tabulátor, nový řádek a podobné bílé znaky."],
				["[[:blank:]]", "Jen mezera a tabulátor."],
				["[[:punct:]]", "Interpunkce a symboly."],
			] satisfies RefRow[],
			headings: {
				optionHead: ["Přepínač", "Co dělá"],
				syntaxHead: ["Zápis", "Význam"],
				regexHead: ["BRE", "ERE", "Význam"],
				flags: "Příznaky",
				replacement: "V náhradě",
				classes: "Třídy znaků (píšou se uvnitř hranatých závorek, např. `[[:digit:]]`)",
			},
			syntax: {
				s: "s/vzor/náhrada/příznaky",
				y: "y/zdroj/cíl/",
				a: "a text",
				i: "i text",
				c: "c text",
				p: "p",
				P: "P",
				l: "l [šířka]",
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
				q: "q [kód]",
				Q: "Q [kód]",
				z: "z",
				b: "b [návěští]",
				t: "t [návěští]",
				T: "T [návěští]",
				":": ":návěští",
				r: "r soubor",
				R: "R soubor",
				w: "w soubor",
				W: "W soubor",
				e: "e [příkaz]",
				"{": "{ příkazy }",
				"#": "# komentář",
				v: "v [verze]",
			} satisfies Record<Command, string>,
			examples: refExamples,
			source: "Podle manuálu GNU sed 4.9, zkráceno a psáno vlastními slovy.",
			sourceLink: "Manuál GNU sed",
		},
	},
};

/** Shape of the UI texts of one language. */
export type Texts = typeof cs;
