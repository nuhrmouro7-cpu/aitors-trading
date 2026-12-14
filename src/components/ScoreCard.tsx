import type { Question } from '../data/types'
import { getLesson } from '../data/academy'
import { fmtScore, grade10 } from '../lib/grade'
import { href } from '../lib/router'
import { Icon } from './Icon'
import { correctLabel } from './Question'

/**
 * Nota sobre 10 + en qué ha fallado + qué corregir. Se usa en las preguntas de cada lección y en los exámenes.
 */
export function ScoreCard({ correct, total, mistakes, onRetry, sameLesson }: {
  correct: number
  total: number
  mistakes: { q: Question; given: string }[]
  onRetry?: () => void
  /** En las preguntas de una lección no hace falta enlazar a la propia lección. */
  sameLesson?: string
}) {
  const g = grade10(correct, total)
  const color = g.tone === 'pos' ? 'var(--green)' : g.tone === 'amber' ? 'var(--amber)' : 'var(--red)'
  const lessons = [...new Set(mistakes.map(m => m.q.lesson).filter((id): id is string => !!id && id !== sameLesson))].map(id => getLesson(id)).filter(l => !!l)
  return (
    <div className="card score-card" style={{ borderColor: color }}>
      <div className="score-top">
        <div className="score-big" style={{ color }}>{fmtScore(g.score)}<span>/10</span></div>
        <div>
          <div className="score-label" style={{ color }}>{g.emoji} {g.label}</div>
          <div className="small muted">{correct} de {total} bien</div>
          <div className="score-bar"><span style={{ width: `${g.score * 10}%`, background: color }} /></div>
        </div>
      </div>
      <p style={{ margin: 0 }}><b>¿Y ahora qué?</b> {g.advice}</p>
      {mistakes.length > 0 && (
        <div className="stack" style={{ gap: 8 }}>
          <b>En qué has fallado y qué corregir</b>
          {mistakes.map(({ q, given }) => (
            <div key={q.id} className="score-miss">
              <div className="small" style={{ fontWeight: 600 }}>❌ {q.prompt}</div>
              <div className="small">Pusiste: <b className="neg">{given}</b>{q.type !== 'open' && <> · Lo correcto: <b className="pos">{correctLabel(q)}</b></>}</div>
              <div className="small muted">💡 {q.explanation}</div>
            </div>
          ))}
        </div>
      )}
      {lessons.length > 0 && (
        <div className="stack" style={{ gap: 6 }}>
          <b className="small">Lecciones para repasar</b>
          <div className="row" style={{ flexWrap: 'wrap', gap: 6 }}>{lessons.map(l => <a key={l!.id} className="btn sm" href={href(`/academia/leccion/${l!.id}`)}><Icon name="book" />{l!.title}</a>)}</div>
        </div>
      )}
      {onRetry && <div><button className="btn" onClick={onRetry}><Icon name="replay" /> Repetir {g.passed ? 'para subir nota' : 'ahora'}</button></div>}
    </div>
  )
}
