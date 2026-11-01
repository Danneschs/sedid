import { cs } from '../cs'
import s from './Program.module.css'

type ProgramProps = {
  lines: string[]
  current?: number
  breakpoints: number[]
  onToggleBreakpoint?: (line: number) => void
}

/** Program with breakpoints. Lines numbered from 1, the current one in yellow. */
export function Program({ lines, current, breakpoints, onToggleBreakpoint }: ProgramProps) {
  return (
    <ol className={s.program}>
      {lines.map((line, i) => {
        const n = i + 1
        return (
          <li key={n} className={s.line} aria-current={n === current ? 'step' : undefined}>
            <button
              type="button"
              className={s.bp}
              aria-pressed={breakpoints.includes(n)}
              aria-label={cs.program.breakpoint(n)}
              title={`${cs.program.breakpoint(n)} (${cs.program.breakpointKey})`}
              onClick={() => onToggleBreakpoint?.(n)}
            />
            <code>{line}</code>
          </li>
        )
      })}
    </ol>
  )
}
