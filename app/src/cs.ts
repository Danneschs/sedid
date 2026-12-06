// All UI texts in one place. The command table is shared by the debugger (hero, hints) and the puzzle.
import type { Command, Group } from "./shared/sed/commands";

/** Czech plural: 1 krok, 2–4 kroky, 0 and 5+ kroků. */
function plural(n: number, one: string, few: string, many: string) {
	if (n === 1) return one;
	return n >= 2 && n <= 4 ? few : many;
}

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

/** All UI texts. Several types in debugger/types.ts are derived from its keys. */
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

	idle: {
		title: "Zatím nic neběželo",
		text: "Napiš příkaz do terminálu a stiskni Enter. Tady pak uvidíš kroky, pattern a hold space.",
	},

	terminal: {
		title: "Terminál",
		keys: "Enter spustí · Shift+Enter nový řádek",
		example: "Napiš příkaz sed, třeba: sed 's/kočka/pes/' vstup.txt",
		prompt: "Příkaz sed",
		stepping: (step: number, total: number) => `krok ${step} z ${total}`,
	},

	files: {
		label: "Soubory",
		add: "Soubor",
		lines: (n: number) => `${n} ${plural(n, "řádek", "řádky", "řádků")}`,
		empty: "prázdný",
	},

	toolbar: {
		run: "Spustit",
		runKey: "Ctrl+Enter",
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
	},

	speeds: { slow: "Pomalu", medium: "Středně", fast: "Rychle" },

	options: {
		title: "Přepínače",
		none: "Žádné zapnuté",
		encoding: "Jak číst znaky",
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

	encodings: { utf8: "Znaky UTF-8", bytes: "Bajty" },

	zones: { script: "Skript", input: "Vstup", debugger: "Debugger", steps: "Kroky" },

	layout: {
		dragZone: "Přetažením hlavičky přesuneš zónu jinam",
		resizeColumns: "Změnit šířku sloupců",
		resizeZones: "Změnit výšku zón",
	},

	scriptModeLabel: "Způsob zápisu",
	scriptModes: { text: "Text", recipes: "Recepty", library: "Knihovna" },
	inputModeLabel: "Zdroj vstupu",
	inputModes: { text: "Text", files: "Soubory" },
	outputModeLabel: "Rozsah výstupu",
	outputModes: { toStep: "Do kroku", all: "Celý" },

	script: {
		placeholder: "Napiš skript, třeba s/kočka/pes/",
		errorAt: (line: number, message: string) => `Chyba ve skriptu na řádku ${line}: ${message}`,
		gotoLine: "Přejít na řádek",
		insertRecipe: "Vložit recept",
		noRecipes: "Recepty tu zatím nejsou.",
		loadScript: "Načíst skript",
		saveScript: "Uložit skript",
		removeScript: "Smazat skript",
		emptyLibrary: "Zatím nemáš uložený žádný skript.",
	},

	input: {
		placeholder: "Napiš text, který má sed zpracovat.",
		addFile: "Přidat soubor",
		removeFile: "Odebrat soubor",
		noFiles: "Zatím tu není žádný soubor.",
		size: (bytes: number) => `${bytes.toLocaleString("cs")} B`,
	},

	hero: {
		idle: "Napiš skript, zadej vstup a stiskni Spustit.",
		stepOf: (step: number, total: number) => `Krok ${step} z ${total}`,
		line: (n: number) => `Řádek ${n}`,
		progress: "Postup krokováním",
		read: (line: number) => `Načten řádek ${line} do pattern space.`,
		skipped: "adresa nesedí, příkaz se přeskočí.",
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
			recipeInserted: "Recept vložen.",
			scriptSaved: "Skript uložen.",
			linkCopied: "Odkaz zkopírován.",
			runFailed: "Sed skončil s chybou:",
			demo: "Sed ještě není napojený. Spustit ukazuje ukázkový běh skriptu 1!G;h;$!d na vstupu A, B, C.",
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
	argLabels,
};
