import s from './Placeholder.module.css'

/** Page of a section that does not exist yet: title and a short note, centered. */
export function Placeholder({ title, text }: { title: string; text: string }) {
  return (
    <div className={s.page}>
      <div className={s.card}>
        <h2>{title}</h2>
        <p>{text}</p>
      </div>
    </div>
  )
}
