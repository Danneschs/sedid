import { Fragment, type ComponentType } from 'react'
import { Column, Columns, Shell, Splitter, ZoneSlot } from '../components/Layout'
import { Rail } from '../components/Panel'
import { cs } from '../cs'
import { AboutSheet } from './AboutSheet'
import { DebuggerZone } from './DebuggerZone'
import { InputZone } from './InputZone'
import { PuzzleSheet } from './PuzzleSheet'
import { ScriptZone } from './ScriptZone'
import { useShortcuts } from './shortcuts'
import { StepsZone } from './StepsZone'
import { TopBar } from './TopBar'
import type { ViewProps, ZoneId, ZoneProps } from './types'
import { useZoneDrag } from './useZoneDrag'

const zoneViews: Record<ZoneId, ComponentType<ZoneProps>> = {
  script: ScriptZone,
  input: InputZone,
  debugger: DebuggerZone,
  steps: StepsZone,
}

/** Splits the combined size of two neighbors by the share of the first one (0–1). */
const split = (a: number, b: number, share: number) => [(a + b) * share, (a + b) * (1 - share)]

/** The whole debugger window. Everything it shows is in state; everything it does goes through actions. */
export function DebuggerView({ state, actions }: ViewProps) {
  useShortcuts({ state, actions })
  const drag = useZoneDrag(actions)
  const { columns, widths, heights, collapsed } = state.layout
  // A column with all zones collapsed narrows to a vertical rail
  const isRail = (col: ZoneId[]) => col.every(z => collapsed[z])

  function resizeColumns(i: number, share: number) {
    const [a, b] = split(widths[i], widths[i + 1], share)
    actions.resizeColumns(widths.with(i, a).with(i + 1, b))
  }

  function resizeZones(above: ZoneId, below: ZoneId, share: number) {
    const [a, b] = split(heights[above], heights[below], share)
    actions.resizeZones({ [above]: a, [below]: b })
  }

  return (
    <Shell top={<TopBar state={state} actions={actions} />}>
      <Columns>
        {columns.map((col, i) => (
          <Fragment key={col.join()}>
            {i > 0 && (
              <Splitter
                direction="columns"
                label={cs.layout.resizeColumns}
                disabled={isRail(col) || isRail(columns[i - 1])}
                onResize={share => resizeColumns(i - 1, share)}
              />
            )}
            {isRail(col) ? (
              <Rail title={col.map(z => cs.zones[z]).join(', ')} onClick={() => actions.toggleZone(col[0])} />
            ) : (
              <Column grow={widths[i]}>
                {col.map((zone, j) => {
                  const Zone = zoneViews[zone]
                  return (
                    <Fragment key={zone}>
                      {j > 0 && (
                        <Splitter
                          direction="rows"
                          label={cs.layout.resizeZones}
                          disabled={collapsed[zone] || collapsed[col[j - 1]]}
                          onResize={share => resizeZones(col[j - 1], zone, share)}
                        />
                      )}
                      <ZoneSlot
                        grow={collapsed[zone] ? undefined : heights[zone]}
                        drop={drag.target?.zone === zone ? drag.target.side : null}
                        {...drag.slotProps(zone)}
                      >
                        <Zone state={state} actions={actions} headProps={drag.headProps(zone)} />
                      </ZoneSlot>
                    </Fragment>
                  )
                })}
              </Column>
            )}
          </Fragment>
        ))}
      </Columns>
      <PuzzleSheet state={state} actions={actions} />
      <AboutSheet state={state} actions={actions} />
    </Shell>
  )
}
