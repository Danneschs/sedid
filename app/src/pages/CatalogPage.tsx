import type { ReactNode } from 'react'
import { CodeEditor } from '../components/CodeEditor'
import { Button, ButtonGroup, Chip, CodeChip, ContextPill, IconButton, Select, Tabs, TogglePill } from '../components/Controls'
import { ChoicePills, Field } from '../components/Field'
import { Hero } from '../components/Hero'
import { EmptyNote, ItemList } from '../components/List'
import { Message } from '../components/Message'
import { Output } from '../components/Output'
import { Panel, Rail } from '../components/Panel'
import { Program } from '../components/Program'
import { StateBox } from '../components/StateBox'
import { Timeline } from '../components/Timeline'
import { Block, Canvas, DropGap, Piece } from '../components/puzzle/Puzzle'
import { DebuggerView } from '../debugger/DebuggerView'
import { emptyState, noopActions } from '../debugger/initial'
import { PuzzleContent } from '../debugger/PuzzleSheet'
import { sampleState } from '../debugger/sample'
import s from './CatalogPage.module.css'

const colors: [string, string][][] = [
  [
    ['--paper', 'pozadí stránky'],
    ['--surface', 'plochy zón, karty'],
    ['--sunken', 'pole, kód, záložky'],
    ['--rule', 'jemné dělení, zakázané prvky'],
    ['--rule-strong', 'neviditelné znaky'],
    ['--graphite', 'vedlejší text, ikony'],
    ['--ink', 'text, tmavé pilulky'],
  ],
  [
    ['--signal', 'jediný akcent: hlavní akce, zapnuté volby, fokus'],
    ['--signal-soft', 'světlé pozadí akcentu'],
    ['--marker', 'aktuální krok a „změněno“, nic jiného'],
    ['--marker-edge', 'pruh postupu'],
  ],
  [
    ['--pattern', 'pattern space'],
    ['--pattern-soft', 'pattern space, pozadí'],
    ['--hold', 'hold space'],
    ['--hold-soft', 'hold space, pozadí'],
    ['--stop', 'breakpointy, chyby, mazání'],
    ['--stop-soft', 'chyba, pozadí'],
    ['--warn-soft', 'varování, pozadí'],
  ],
]

const groupColors = ['--g-edit', '--g-print', '--g-hold', '--g-flow', '--g-jump', '--g-file', '--g-struct']

const opt = <T extends string>(...values: T[]) => values.map(value => ({ value, label: value }))

// Reads values directly from theme.css so the catalog never shows different colors than the app.
const token = (name: string) => getComputedStyle(document.documentElement).getPropertyValue(name).trim()

function Section({ title, note, children }: { title: string; note?: string; children: ReactNode }) {
  return (
    <section className={s.section}>
      <div className={s.sectionHead}>
        <h2>{title}</h2>
        {note && <p>{note}</p>}
      </div>
      {children}
    </section>
  )
}

function Row({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className={s.row}>
      <span className={s.rowLabel}>{label}</span>
      <div className={s.rowBody}>{children}</div>
    </div>
  )
}

/** Design system page: the debugger window in two states and every element on its own. Development only. */
export default function CatalogPage() {
  return (
    <main className={s.page}>
      <header className={s.intro}>
        <h1>Design systém sed debuggeru</h1>
        <p>
          Všechny prvky rozhraní na jednom místě, bez funkcí. Okno debuggeru je stejná komponenta jako v aplikaci,
          jen dostává ukázková data.
        </p>
      </header>

      <Section title="Okno při krokování" note="Skript 1!G;h;$!d na vstupu A, B, C, zastaveno na kroku 6.">
        <div className={s.frame}>
          <DebuggerView state={sampleState} actions={noopActions} />
        </div>
      </Section>

      <Section title="Prázdné okno" note="Stav po otevření aplikace. Každá zóna říká, co udělat dál.">
        <div className={s.frame}>
          <DebuggerView state={emptyState} actions={noopActions} />
        </div>
      </Section>

      <Section title="Sbalené zóny" note="Sbalená zóna zabere jen hlavičku. Sbalený celý sloupec je lišta 48 px.">
        <div className={s.frameShort}>
          <DebuggerView
            state={{
              ...sampleState,
              notices: [],
              optionsCollapsed: true,
              layout: { ...sampleState.layout, collapsed: { script: true, input: false, debugger: false, steps: true } },
            }}
            actions={noopActions}
          />
        </div>
      </Section>

      <Section title="Skládačka" note="V aplikaci je v modálním okně. Dílky se zářezem a výstupkem, barvy podle skupin.">
        <div className={s.frameSheet}>
          <PuzzleContent state={sampleState} actions={noopActions} />
        </div>
        <div className={s.grid2}>
          <div className={s.frameSmall}>
            <Canvas />
          </div>
          <div className={s.frameSmall}>
            <Canvas>
              <Piece group="jump" letter=":" name="Návěští" params={['a']} />
              <DropGap />
              <Piece group="flow" letter="N" name="Přidat další řádek" />
              <Block name="Blok příkazů" params={['$!']}>
                <Piece group="jump" letter="b" name="Skočit" params={['a']} />
              </Block>
            </Canvas>
          </div>
        </div>
      </Section>

      <Section title="Barvy" note="Každá barva má jednu roli. Stavy sedu mají svou barvu všude, kde se o nich mluví.">
        {colors.map((set, i) => (
          <div key={i} className={s.swatches}>
            {set.map(([name, role]) => (
              <figure key={name} className={s.swatch}>
                <span style={{ background: `var(${name})` }} />
                <figcaption>
                  <code>{name}</code> <span className={s.hex}>{token(name)}</span>
                  <br />
                  {role}
                </figcaption>
              </figure>
            ))}
          </div>
        ))}
        <div className={s.groupRow}>
          {groupColors.map(g => (
            <span key={g} className={s.groupChip} style={{ background: `var(${g})` }}>
              <code>{g}</code> {token(g)}
            </span>
          ))}
        </div>
      </Section>

      <Section title="Písmo" note="Lexend pro rozhraní, IBM Plex Mono pro kód a hodnoty. Čísla mají pevnou šířku.">
        <div className={s.typeScale}>
          <p className={s.tHero}><CodeChip>h</CodeChip>: zkopíruje pattern space do hold space. Hold space se změnil.</p>
          <p className={s.tZone}>Nadpis zóny, Lexend 600, 18 px</p>
          <p>Text rozhraní, Lexend 400, 15,5 px, řádkování 1,5</p>
          <p className={s.tLabel}>Popisek skupiny, Lexend 500, 14,5 px</p>
          <p className={s.tState}>Hodnota stavu, Plex Mono 18 px: B↵A</p>
          <p className={s.tMono}>Kód, Plex Mono 14,5 px: s/^\(.*\)$/[\1]/</p>
        </div>
      </Section>

      <Section title="Tlačítka">
        <Row label="S textem">
          <Button variant="primary" size="main" icon="run">Spustit</Button>
          <Button variant="marker" size="step" icon="step">Krok</Button>
          <Button variant="marker" size="step" icon="step" disabled>Krok</Button>
          <Button icon="stepBack">Krok zpět</Button>
          <Button icon="stepBack" disabled>Krok zpět</Button>
          <Button variant="danger" icon="trash">Smazat</Button>
        </Row>
        <Row label="Ikony">
          <ButtonGroup label="Ukázka">
            <IconButton icon="restart" label="Od začátku" />
            <IconButton icon="skipCycle" label="Přeskoč cyklus" />
            <IconButton icon="toBreakpoint" label="Běž na breakpoint" shortcut="F5" />
            <IconButton icon="pause" label="Pozastavit" />
          </ButtonGroup>
          <IconButton variant="round" icon="link" label="Sdílet odkazem" />
          <IconButton variant="round" icon="info" label="O programu" />
          <IconButton variant="round" icon="puzzle" label="Otevřít skládačku" />
        </Row>
      </Section>

      <Section title="Přepínače, záložky, štítky">
        <Row label="Přepínače">
          <TogglePill label="-n" hint="Nevypisovat pattern space na konci cyklu" checked={false} />
          <TogglePill label="-E" hint="Rozšířené regulární výrazy" checked />
          <Select label="Jak číst znaky" options={opt('Znaky UTF-8', 'Bajty')} value="Znaky UTF-8" />
        </Row>
        <Row label="Záložky">
          <Tabs label="Způsob zápisu" options={opt('Text', 'Bloky', 'Recepty', 'Knihovna')} value="Bloky" />
        </Row>
        <Row label="Štítky">
          <Chip kind="pattern">pattern</Chip>
          <Chip kind="hold">hold</Chip>
          <Chip kind="output">výstup</Chip>
          <Chip kind="skipped">přeskočen</Chip>
          <Chip kind="changed">změněno</Chip>
          <Chip>soubor</Chip>
          <CodeChip>$!d</CodeChip>
        </Row>
        <Row label="Kontext">
          <ContextPill dark>Krok 7 z 15</ContextPill>
          <ContextPill>Cyklus 2</ContextPill>
        </Row>
      </Section>

      <Section title="Zóny a zprávy">
        <div className={s.zones}>
          <Panel title="Vstup" extras={<Tabs label="Zdroj vstupu" options={opt('Text', 'Soubory')} value="Soubory" />}>
            <ItemList
              items={[{ id: 'a', title: 'seznam.txt', detail: '1 204 B' }, { id: 'b', title: 'adresy.csv', detail: '88 B' }]}
              action={() => <IconButton icon="trash" label="Odebrat soubor" />}
            />
          </Panel>
          <Panel title="Skript" collapsed />
          <Rail title="Kroky" />
        </div>
        <div className={s.stack}>
          <Message kind="info" onClose={() => {}}>Recept vložen.</Message>
          <Message kind="error" action={<Button>Přejít na řádek</Button>}>Chyba ve skriptu na řádku 2: unknown command: `k'</Message>
          <Message kind="warn">Prohlížeč nedovolil úložiště. Aplikace funguje, ale nic se neuloží.</Message>
          <EmptyNote action={<Button icon="plus">Přidat soubor</Button>}>Zatím tu není žádný soubor.</EmptyNote>
        </div>
      </Section>

      <Section title="Krokování" note="Hlavní věta, stavy, časová osa, program a výstup samostatně.">
        <div className={s.card}>
          <Hero progress={{ step: 11, total: 13 }} context={['Cyklus 3', 'Řádek 3']} code="h">
            zkopíruje pattern space do hold space. Hold space se změnil.
          </Hero>
        </div>
        <div className={s.grid3}>
          <StateBox kind="pattern" value={'C\nB\nA'} changed />
          <StateBox kind="hold" value="" />
          <StateBox kind="pattern" value={'jméno:\tJan Novák\r\n\0'} />
        </div>
        <div className={s.grid2}>
          <div className={s.card}>
            <Timeline
              cycles={[
                {
                  n: 412,
                  steps: [
                    { n: 1205, label: 'Načten řádek 412', tags: ['pattern'] },
                    { n: 1206, label: '/^#/ d', mono: true, tags: ['skipped'] },
                    { n: 1207, label: 's/  */ /g', mono: true, tags: ['pattern'] },
                    { n: 1208, label: '$! N', mono: true, tags: ['pattern'] },
                    { n: 1209, label: 'P', mono: true, tags: ['output'] },
                  ],
                },
              ]}
              current={1208}
              hiddenBefore={1204}
              hiddenAfter={3}
            />
          </div>
          <div className={s.stack}>
            <div className={s.card}>
              <Program lines={['/^#/d', 's/  */ /g', '$!N', 'P', 'D']} current={3} breakpoints={[1, 4]} />
            </div>
            <div className={s.card}>
              <Output before={'C\n'} fresh={'B\nA\n'} empty="" />
            </div>
          </div>
        </div>
      </Section>

      <Section title="Editor a pole">
        <div className={s.grid3}>
          <CodeEditor label="Skript s chybou" value={'s/a/b/\nk\np'} errorLine={2} />
          <Field label="Hledaný vzor" value="^\(.*\)$" mono hint="Základní regulární výraz, bez -E." />
          <ChoicePills label="Na které řádky" options={opt('Všechny', 'Řádek', 'Rozsah')} value="Rozsah" />
        </div>
      </Section>
    </main>
  )
}
