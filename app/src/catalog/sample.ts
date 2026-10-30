import { demoInput, demoRun, demoScript } from '../debugger/demo'
import { emptyState } from '../debugger/initial'
import { recipes } from '../debugger/recipes'
import type { DebuggerState } from '../debugger/types'

// Ukázkový stav pro katalog: ukázkový běh zastavený na kroku 6, rozpracovaná skládačka.
export const sampleState: DebuggerState = {
  ...emptyState,
  script: demoScript,
  input: demoInput,
  breakpoints: [3],
  run: demoRun(6),
  notices: [
    { id: 'stale', code: 'stale' },
  ],
  recipes,
  puzzle: {
    open: false,
    selectedId: 'g',
    nodes: [
      { id: 'g', command: 'G', addressKind: 'line', address: '1!', args: [] },
      { id: 'h', command: 'h', addressKind: 'all', address: '', args: [] },
      {
        id: 'blk',
        command: '{',
        addressKind: 'pattern',
        address: '/^#/',
        args: [],
        children: [
          { id: 's', command: 's', addressKind: 'all', address: '', args: ['a', 'b', 'g'] },
          { id: 'p', command: 'p', addressKind: 'all', address: '', args: [] },
        ],
      },
      { id: 'd', command: 'd', addressKind: 'last', address: '$!', args: [] },
    ],
  },
}
