import { Fragment } from 'react'
import { ChoicePills, Field } from '../components/Field'
import { Block, Canvas, DropGap, PaletteGroup, Piece, PuzzleWindow, Settings, SettingsEmpty } from '../components/puzzle/Puzzle'
import { Sheet } from '../components/Sheet'
import { cs } from '../cs'
import { choices } from './choices'
import { commandArgs, commandExplain, commandName, groupOf, groups, palette } from './commands'
import { locate } from './model'
import type { DebuggerActions, PuzzleNode, ViewProps } from './types'
import { upperHalf, usePieceDrag, type PieceDrag } from './usePieceDrag'

const addressKinds = choices(cs.puzzle.addressKinds)

/** Puzzle in a modal window. */
export function PuzzleSheet({ state, actions }: ViewProps) {
  return (
    <Sheet open={state.puzzle.open} label={cs.puzzle.title} onClose={actions.closePuzzle}>
      <PuzzleContent state={state} actions={actions} />
    </Sheet>
  )
}

/** Puzzle content: piece palette, canvas, settings of the selected piece. */
export function PuzzleContent({ state, actions }: ViewProps) {
  const { puzzle } = state
  const drag = usePieceDrag(actions)
  const found = locate(puzzle.nodes, puzzle.selectedId)

  return (
    <PuzzleWindow
      script={state.script}
      onClose={actions.closePuzzle}
      palette={groups.map(g => (
        <PaletteGroup key={g} group={g}>
          {palette[g].map(cmd => (
            <Piece
              key={cmd}
              group={g}
              letter={cmd}
              name={commandName(cmd)}
              onClick={() => actions.addPiece(cmd)}
              {...drag.sourceProps({ from: 'palette', command: cmd })}
            />
          ))}
        </PaletteGroup>
      ))}
      canvas={
        <Canvas
          // Only the truly empty canvas means "at the end"; gaps between pieces keep the last place
          {...drag.targetProps(e => (e.target === e.currentTarget ? { parentId: null, index: puzzle.nodes.length } : null))}
          onKeyDown={e => {
            if (e.key === 'Delete' && puzzle.selectedId) actions.removePiece(puzzle.selectedId)
          }}
        >
          {(puzzle.nodes.length > 0 || drag.target) && (
            <Pieces nodes={puzzle.nodes} parentId={null} selectedId={puzzle.selectedId} actions={actions} drag={drag} />
          )}
        </Canvas>
      }
      settings={
        found ? (
          <PieceSettings
            node={found.node}
            canMoveUp={found.index > 0}
            canMoveDown={found.index < found.siblings.length - 1}
            actions={actions}
          />
        ) : (
          <SettingsEmpty />
        )
      }
    />
  )
}

type PiecesProps = {
  nodes: PuzzleNode[]
  parentId: string | null
  selectedId: string | null
  actions: DebuggerActions
  drag: PieceDrag
}

/** Pieces of one list (canvas or block), blocks recursively. A dashed gap at the drop place. */
function Pieces({ nodes, parentId, selectedId, actions, drag }: PiecesProps) {
  const gapAt = (index: number) =>
    drag.target?.parentId === parentId && drag.target.index === index && (
      // The gap keeps its place even under the cursor, otherwise the pieces would dodge and the gap would jump
      <DropGap {...drag.targetProps(() => null)} />
    )

  return (
    <>
      {nodes.map((node, i) => {
        const before = { parentId, index: i }
        const after = { parentId, index: i + 1 }
        const common = {
          name: commandName(node.command),
          params: [node.addressKind === 'all' ? '' : node.address, ...node.args].filter(Boolean),
          selected: node.id === selectedId,
        }
        const pieceProps = {
          onClick: () => actions.selectPiece(node.id),
          ...drag.sourceProps({ from: 'canvas', id: node.id }),
        }
        return (
          <Fragment key={node.id}>
            {gapAt(i)}
            {node.command === '{' ? (
              <Block
                {...common}
                headProps={{
                  ...pieceProps,
                  // Upper half of the header = before the block, lower half = inside at the start
                  ...drag.targetProps(e => (upperHalf(e) ? before : { parentId: node.id, index: 0 })),
                }}
                innerProps={drag.targetProps(e =>
                  e.target === e.currentTarget ? { parentId: node.id, index: node.children?.length ?? 0 } : null,
                )}
                jawProps={drag.targetProps(() => after)}
              >
                <Pieces nodes={node.children ?? []} parentId={node.id} selectedId={selectedId} actions={actions} drag={drag} />
              </Block>
            ) : (
              <Piece
                {...common}
                {...pieceProps}
                {...drag.targetProps(e => (upperHalf(e) ? before : after))}
                group={groupOf(node.command)}
                letter={node.command}
              />
            )}
          </Fragment>
        )
      })}
      {gapAt(nodes.length)}
    </>
  )
}

type PieceSettingsProps = { node: PuzzleNode; canMoveUp: boolean; canMoveDown: boolean; actions: DebuggerActions }

/** Settings of the selected piece: address and command parameters with labels above the fields. */
function PieceSettings({ node, canMoveUp, canMoveDown, actions }: PieceSettingsProps) {
  return (
    <Settings
      group={groupOf(node.command)}
      letter={node.command}
      name={commandName(node.command)}
      explain={commandExplain(node.command)}
      canMoveUp={canMoveUp}
      canMoveDown={canMoveDown}
      onUp={() => actions.movePiece(node.id, -1)}
      onDown={() => actions.movePiece(node.id, 1)}
      onDuplicate={() => actions.duplicatePiece(node.id)}
      onRemove={() => actions.removePiece(node.id)}
    >
      <ChoicePills
        label={cs.puzzle.address}
        options={addressKinds}
        value={node.addressKind}
        onChange={kind => actions.setPieceAddress(node.id, kind, node.address)}
      />
      {node.addressKind !== 'all' && (
        <Field
          label={cs.puzzle.addressField}
          value={node.address}
          mono
          onChange={address => actions.setPieceAddress(node.id, node.addressKind, address)}
        />
      )}
      {commandArgs(node.command).map((label, i) => (
        <Field
          key={label}
          label={label}
          value={node.args[i] ?? ''}
          mono
          onChange={value => actions.setPieceArg(node.id, i, value)}
        />
      ))}
    </Settings>
  )
}
