import { useState } from 'react'
import type { Question } from '../data/types'
import { Icon } from './Icon'

export type Given = number | boolean | string | null

export function isCorrect(q: Question, given: Given): boolean {
  if (given === null || given === undefined || given === '') return false
  if (q.type === 'mc') return given === q.answer
  if (q.type === 'tf') return given === q.answer
  if (q.type === 'num') {
    const v = typeof given === 'number' ? given : Number(String(given).replace(/\s/g, '').replace(/\./g, '').replace(',', '.'))
    const v2 = typeof given === 'number' ? given : Number(String(given).replace(',', '.'))
    const tol = q.tolerance ?? 0
    const ok = (x: number) => Number.isFinite(x) && Math.abs(x - (q.answer as number)) <= tol + 1e-9
    return ok(v) || ok(v2)
  }
  if (q.type === 'open') return given === 'self-ok'
  return false
}

export function givenLabel(q: Question, given: Given): string {
  if (given === null || given === '') return 'Sin responder'
  if (q.type === 'mc') return q.options![given as number] ?? String(given)
  if (q.type === 'tf') return given ? 'Verdadero' : 'Falso'
  if (q.type === 'open') return given === 'self-ok' ? 'Autoevaluada: correcta' : 'Autoevaluada: a repasar'
  return String(given)
}

export function correctLabel(q: Question): string {
  if (q.type === 'mc') return q.options![q.answer as number]
  if (q.type === 'tf') return q.answer ? 'Verdadero' : 'Falso'
  if (q.type === 'num') return String(q.answer).replace('.', ',') + (q.unit ? ' ' + q.unit : '')
  return q.model ?? ''
}

/** Pregunta interactiva. reveal: mostrar corrección (modo aprendizaje o revisión). */
export function QuestionView({ q, index, given, onAnswer, reveal }: { q: Question; index?: number; given: Given; onAnswer: (g: Given) => void; reveal: boolean }) {
  const [text, setText] = useState(typeof given === 'string' && q.type !== 'open' ? given : '')
  const [openText, setOpenText] = useState('')
  const [showModel, setShowModel] = useState(false)
  const answered = given !== null && given !== ''
  const locked = reveal && answered
  const ok = answered && isCorrect(q, given)
  const optClass = (match: boolean, chosen: boolean) => {
    if (!locked) return chosen ? 'option sel' : 'option'
    if (match) return 'option right'
    return chosen ? 'option wrong' : 'option'
  }
  return (
    <div className="stack" style={{ gap: 10 }}>
      <div style={{ fontWeight: 600 }}>{index !== undefined ? `${index + 1}. ` : ''}{q.prompt}</div>
      {q.type === 'mc' && q.options!.map((o, i) => (
        <button key={i} className={optClass(i === q.answer, given === i)} disabled={locked} onClick={() => onAnswer(i)} aria-pressed={given === i}>
          <span className="badge">{String.fromCharCode(65 + i)}</span><span>{o}</span>
        </button>
      ))}
      {q.type === 'tf' && (
        <div className="grid g2">
          {[true, false].map(v => (
            <button key={String(v)} className={optClass(v === q.answer, given === v)} disabled={locked} onClick={() => onAnswer(v)} aria-pressed={given === v}>{v ? 'Verdadero' : 'Falso'}</button>
          ))}
        </div>
      )}
      {q.type === 'num' && (
        <div className="row">
          <input style={{ maxWidth: 220 }} inputMode="decimal" value={text} disabled={locked} placeholder="Tu respuesta" aria-label="Respuesta numérica"
            onChange={e => setText(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && text.trim()) onAnswer(text.trim()) }} />
          {q.unit && <span className="muted">{q.unit}</span>}
          {!locked && <button className="btn sm" disabled={!text.trim()} onClick={() => onAnswer(text.trim())}>{answered ? 'Actualizar' : 'Responder'}</button>}
          {!reveal && answered && <span className="xs muted">Respuesta guardada</span>}
        </div>
      )}
      {q.type === 'open' && (
        <div className="stack" style={{ gap: 8 }}>
          <textarea value={openText} onChange={e => setOpenText(e.target.value)} placeholder="Escribe tu respuesta…" rows={3} disabled={answered && reveal} />
          {!showModel ? (
            <button className="btn sm" style={{ alignSelf: 'flex-start' }} disabled={!openText.trim()} onClick={() => setShowModel(true)}>Comparar con la respuesta modelo</button>
          ) : (
            <div className="callout small">
              <p><b>Respuesta modelo:</b> {q.model}</p>
              <p className="mt-s">¿Tu respuesta recoge las ideas principales?</p>
              <div className="row mt-s">
                <button className={'btn sm ' + (given === 'self-ok' ? 'primary' : '')} onClick={() => onAnswer('self-ok')}>Sí, la recoge</button>
                <button className={'btn sm ' + (given === 'self-ko' ? 'danger' : '')} onClick={() => onAnswer('self-ko')}>No del todo</button>
              </div>
            </div>
          )}
        </div>
      )}
      {locked && (
        <div className={'callout small ' + (ok ? 'ok' : 'danger')} role="status">
          <p><b><Icon name={ok ? 'check' : 'x'} /> {ok ? 'Correcto.' : q.type === 'open' ? 'A repasar.' : `Respuesta correcta: ${correctLabel(q)}.`}</b> {q.explanation}</p>
        </div>
      )}
    </div>
  )
}
