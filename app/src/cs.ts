// All UI texts in one place. The command table is shared by the debugger (hero, hints) and the puzzle.
import type { FileNameError } from "./debugger/types";
import type { Lesson, RefExample, RefRow, RefTopic } from "./guide/types";
import type { Command, Group } from "./shared/sed/commands";
import type { ShellError } from "./shared/sed/shell";
import type { DebugCommand } from "./shared/sed/types";

/** Czech plural: 1 krok, 2–4 kroky, 0 and 5+ kroků. */
function plural(n: number, one: string, few: string, many: string) {
	if (n === 1) return one;
	return n >= 2 && n <= 4 ? few : many;
}

// Commands only the debugger shows (the puzzle has no pieces for them), same shape as `commands`
const debugCommands: Record<Exclude<DebugCommand, Command>, [name: string, explain: string]> = {
	"}": ["Konec bloku", "uzavře blok příkazů."],
	F: ["Jméno souboru", "vypíše jméno aktuálního vstupního souboru."],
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
	e: ["Spustit příkaz", "spustí příkaz v simulovaném shellu a vloží jeho výstup."],
	"{": ["Blok příkazů", "provede příkazy uvnitř jen na vybraných řádcích."],
	"#": ["Komentář", "poznámka pro lidi, sed ji přeskočí."],
};

// Parameter labels in piece settings, in the order of the command syntax. Commands without parameters are missing.
const argLabels: Partial<Record<Command, string[]>> = {
	s: ["Hledaný vzor", "Náhrada", "Příznaky"],
	y: ["Znaky", "Nahradit znaky"],
	a: ["Text"],
	i: ["Text"],
	c: ["Text"],
	l: ["Délka řádku"],
	q: ["Návratový kód"],
	Q: ["Návratový kód"],
	b: ["Návěští"],
	t: ["Návěští"],
	T: ["Návěští"],
	":": ["Název"],
	r: ["Soubor"],
	R: ["Soubor"],
	w: ["Soubor"],
	W: ["Soubor"],
	e: ["Příkaz"],
	"#": ["Text"],
};

/** All UI texts. StepTag (shared/sed/types.ts) derives from its keys. */
export const cs = {
	brand: { mark: "SED", rest: "id" },

	nav: {
		label: "Sekce aplikace",
		guide: "Průvodce SEDem",
		debugger: "Debugger",
		puzzle: "Skládačka",
		share: "Sdílet odkazem",
		about: "O programu",
	},

	placeholder: "Připravujeme.",

	/** The share modal (navbar link icon). */
	share: {
		text: "Odkaz otevře debugger s tvými soubory a spustí v něm poslední příkaz. Data jsou přímo v odkazu, na žádný server se neposílají.",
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

	idle: {
		title: "Zatím nic neběželo",
		text: "Napiš příkaz do terminálu a stiskni Enter. Tady pak uvidíš kroky, pattern a hold space.",
	},

	terminal: {
		title: "Terminál",
		keys: "Enter spustí · Shift+Enter nový řádek · Tab doplní",
		/** The clear button; typing clear or cls does the same. */
		clear: "Vymazat",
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
	},

	files: {
		label: "Soubory",
		add: "Soubor",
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

	input: {
		placeholder: "Napiš text, který má sed zpracovat.",
		addFile: "Přidat soubor",
		removeFile: "Odebrat soubor",
		noFiles: "Zatím tu není žádný soubor.",
		size: (bytes: number) => `${bytes.toLocaleString("cs")} B`,
	},

	hero: {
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
		changed: (pattern: boolean, hold: boolean) =>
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
		breakpoint: (line: number) => `Breakpoint na řádku ${line}`,
		breakpointKey: "F9",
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
		shortcuts: "Klávesové zkratky",
		toggleBreakpoint: "Breakpoint na aktuálním řádku programu",
		closeWindow: "Zavřít okno",
		deletePiece: "Smazat vybraný dílek ve skládačce",
		deleteKey: "Delete",
	},

	puzzle: {
		title: "Skládačka",
		close: "Zavřít skládačku",
		closeKey: "Esc",
		palette: "Krabička dílků",
		settings: "Nastavení dílku",
		emptyCanvas: "Sem přetáhni první dílek z krabičky vlevo.",
		noSelection: "Vyber dílek na ploše a tady ho nastavíš.",
		dropHere: "Sem zapadne dílek",
		result: "Výsledný skript",
		address: "Na které řádky",
		addressField: "Adresa",
		addressKinds: { all: "Všechny", line: "Řádek", range: "Rozsah", pattern: "Vzor", last: "Poslední" },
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
			try: "Vyzkoušet v debuggeru",
			failed: "Ukázku se nepodařilo spustit.",
		},
		remember: "Co si zapamatovat",
		replace: {
			question: "Nahradit rozdělanou práci příkladem z průvodce?",
			replace: "Nahradit",
			keep: "Ponechat",
		},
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
					"V příkladu má skript jediný příkaz: `s/kočka/pes/` najde v pattern space text „kočka“ a nahradí ho textem „pes“. Pusť si ho a sleduj, co se děje s každým řádkem.",
					{
						example: {
							command: "sed 's/kočka/pes/' vstup.txt",
							input: "kočka leží na okně\npes spí na gauči\nkočka a pes\n",
						},
					},
					{
						remember:
							"Na konci každého cyklu sed vypíše pattern space sám od sebe. Proto se na výstupu objeví i řádky, které skript nezměnil.",
					},
				],
			},
			{ title: "Výpis a `-n`", blocks: [] },
			{ title: "Adresy", blocks: [] },
			{ title: "Nahrazování `s`", blocks: [] },
			{ title: "Mazání a úpravy textu", blocks: [] },
			{ title: "Víc řádků najednou", blocks: [] },
			{ title: "Hold space", blocks: [] },
			{ title: "Skoky a smyčky", blocks: [] },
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
			} satisfies Record<Command, string>,
			examples: {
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
			} as Partial<Record<Command, RefExample>>,
			source: "Podle manuálu GNU sed 4.9, zkráceno a psáno vlastními slovy.",
			sourceLink: "Manuál GNU sed",
		},
	},
};
