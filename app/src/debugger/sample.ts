import { demoInput, demoRun, demoScript } from './demo'
import { emptyState } from './initial'
import { recipes } from './recipes'
import type { DebuggerState } from './types'

/** Sample state for the catalog: demo run stopped at step 6, puzzle in progress. */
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
