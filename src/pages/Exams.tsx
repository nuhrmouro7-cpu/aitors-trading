import { ScoreCard } from '../components/ScoreCard'
import { fmtScore, grade10 } from '../lib/grade'
import { useMemo, useRef, useState } from 'react'
import { QUESTION_BANK, getLesson, AREA_LABEL } from '../data/academy'
import { GLOSSARY } from '../data/glossary'
import type { Question } from '../data/types'
import { setState, useStore } from '../lib/store'
import { PageHead, Tabs, Empty, toast, confirmDialog } from '../components/ui'
import { Icon } from '../components/Icon'
import { QuestionView, isCorrect, givenLabel, correctLabel, type Given } from '../components/Question'
import { LineChart } from '../components/Chart'
import { dateTime, pct, uid, minutes } from '../lib/format'
import { href, navigate } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import { isDue, review, type Grade } from '../lib/srs'
import type { ExamAttempt } from '../lib/types'

type Tab = 'nuevo' | 'historial' | 'tarjetas'

export function ExamsPage({ tab = 'nuevo' }: { tab?: string }) {
  const t = (['nuevo', 'historial', 'tarjetas'].includes(tab) ? tab : 'nuevo') as Tab
  const [running, setRunning] = useState<{ qs: Question[]; mode: ExamAttempt['mode']; area: string; difficulty: ExamAttempt['difficulty'] } | null>(null)
  usePageContext({ section: 'Exámenes interactivos', detail: running ? `examen en curso (modo ${running.mode})` : undefined, examLock: !!running && running.mode === 'examen' })
  if (running) return <ExamRun {...running} onExit={() => setRunning(null)} />
  return (
    <div>
      <PageHead eyebrow="Formación" title="Exámenes interactivos">Evalúa tu comprensión, revisa los errores con su explicación y repasa con tarjetas de memoria.</PageHead>
      <Tabs tabs={[{ id: 'nuevo', label: 'Nuevo examen' }, { id: 'historial', label: 'Historial y evolución' }, { id: 'tarjetas', label: 'Tarjetas de memoria' }]} value={t} onChange={v => navigate(v === 'nuevo' ? '/examenes' : `/examenes/${v}`)} />
      {t === 'nuevo' && <ExamConfig onStart={setRunning} />}
      {t === 'historial' && <ExamHistory />}
      {t === 'tarjetas' && <Flashcards />}
    </div>
  )
}

function shuffle<T>(a: T[]): T[] { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }

function ExamConfig({ onStart }: { onStart: (c: { qs: Question[]; mode: ExamAttempt['mode']; area: string; difficulty: ExamAttempt['difficulty'] }) => void }) {
  const exams = useStore(s => s.exams)
  const [area, setArea] = useState('todas')
  const [difficulty, setDifficulty] = useState<ExamAttempt['difficulty']>(0)
  const [n, setN] = useState(10)
  const [mode, setMode] = useState<ExamAttempt['mode']>('aprendizaje')
  const [types, setTypes] = useState<string[]>(['mc', 'tf', 'num', 'open'])
  const [onlyFailed, setOnlyFailed] = useState(false)
  const failedIds = useMemo(() => {
    const last = new Map<string, boolean>()
    for (const a of [...exams].sort((x, y) => x.date.localeCompare(y.date))) for (const r of a.answers) last.set(r.questionId, r.correct)
    return new Set([...last.entries()].filter(([, ok]) => !ok).map(([id]) => id))
  }, [exams])
  const pool = QUESTION_BANK.filter(q => (area === 'todas' || q.area === area) && (difficulty === 0 || q.difficulty === difficulty) && types.includes(q.type) && (!onlyFailed || failedIds.has(q.id)))
  return (
    <div className="grid g2">
      <div className="card stack">
        <h2>Configura tu examen</h2>
        <div className="small muted">Área</div>
        <div className="row">{['todas', 'inicio', 'psicologia', 'riesgo', 'fundamentos', 'mercados', 'tecnico', 'fundamental', 'cuantitativo', 'avanzado'].map(a => <button key={a} className="chip" aria-pressed={area === a} onClick={() => setArea(a)}>{a === 'todas' ? 'Todas' : AREA_LABEL[a]}</button>)}</div>
        <div className="small muted">Dificultad</div>
        <div className="row">{([0, 1, 2, 3] as const).map(d => <button key={d} className="chip" aria-pressed={difficulty === d} onClick={() => setDifficulty(d)}>{['Mixta', 'Básica', 'Media', 'Alta'][d]}</button>)}</div>
        <div className="small muted">Tipos de pregunta</div>
        <div className="row">{[['mc', 'Tipo test'], ['tf', 'Verdadero/falso'], ['num', 'Ejercicios numéricos'], ['open', 'Respuesta abierta']].map(([id, l]) => <button key={id} className="chip" aria-pressed={types.includes(id)} onClick={() => setTypes(t => t.includes(id) ? t.filter(x => x !== id) : [...t, id])}>{l}</button>)}</div>
        <label className="field">Número de preguntas: <b style={{ color: 'var(--text)' }}>{Math.min(n, pool.length)}</b><input type="range" min={3} max={40} value={n} onChange={e => setN(Number(e.target.value))} /></label>
        <div className="small muted">Modo</div>
        <div className="grid g2">
          <button className={'option' + (mode === 'aprendizaje' ? ' sel' : '')} onClick={() => setMode('aprendizaje')}><div><b>Aprendizaje</b><div className="xs muted">Corrección y explicación inmediata en cada pregunta.</div></div></button>
          <button className={'option' + (mode === 'examen' ? ' sel' : '')} onClick={() => setMode('examen')}><div><b>Examen</b><div className="xs muted">Sin ayudas; corrección al final. El tutor no revela respuestas.</div></div></button>
        </div>
        <label className="checkline"><input type="checkbox" checked={onlyFailed} onChange={() => setOnlyFailed(v => !v)} />Solo preguntas que fallé la última vez ({failedIds.size})</label>
        <p className="xs muted" style={{ margin: 0 }}>Preguntas disponibles con estos filtros: {pool.length}.</p>
        <button className="btn primary" disabled={pool.length === 0} onClick={() => onStart({ qs: shuffle(pool).slice(0, Math.min(n, pool.length)), mode, area, difficulty })}><Icon name="play" /> Empezar</button>
      </div>
      <div className="card stack">
        <h2>Cómo se evalúa</h2>
        <ul className="small">
          <li>Las preguntas miden comprensión: cálculos, casos y conceptos, no solo memoria.</li>
          <li>Cada fallo incluye una explicación y enlaza con la lección que conviene repasar.</li>
          <li>Las respuestas abiertas se autoevalúan comparando con una respuesta modelo.</li>
          <li>Las preguntas falladas se pueden repetir con el filtro "Solo preguntas que fallé".</li>
          <li>Los resultados son un reconocimiento educativo interno, no una acreditación oficial.</li>
        </ul>
        <p className="small muted">Banco actual: {QUESTION_BANK.length} preguntas de psicología, riesgo y fundamentos. Crecerá con cada módulo nuevo.</p>
      </div>
    </div>
  )
}

function ExamRun({ qs, mode, area, difficulty, onExit }: { qs: Question[]; mode: ExamAttempt['mode']; area: string; difficulty: ExamAttempt['difficulty']; onExit: () => void }) {
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState<Record<string, Given>>({})
  const [done, setDone] = useState<ExamAttempt | null>(null)
  const start = useRef(Date.now())
  const q = qs[i]
  const finish = () => {
    const recs = qs.map(q => ({ questionId: q.id, correct: isCorrect(q, answers[q.id] ?? null), given: givenLabel(q, answers[q.id] ?? null) }))
    const attempt: ExamAttempt = { id: uid('x'), date: new Date().toISOString(), area, mode, difficulty, score: recs.filter(r => r.correct).length / qs.length, answers: recs, durationSec: Math.round((Date.now() - start.current) / 1000) }
    setState(s => ({ ...s, exams: [...s.exams, attempt] }))
    setDone(attempt)
    toast('Examen guardado en tu historial')
  }
  if (done) return <ExamResult attempt={done} qs={qs} onExit={onExit} onRetry={() => { setAnswers({}); setI(0); setDone(null); start.current = Date.now() }} />
  const answered = qs.filter(q => answers[q.id] !== undefined && answers[q.id] !== null).length
  return (
    <div style={{ maxWidth: 820 }}>
      <div className="row between mb">
        <div><div className="eyebrow">Modo {mode}</div><h1 style={{ margin: 0 }}>Pregunta {i + 1} de {qs.length}</h1></div>
        <button className="btn ghost" onClick={async () => { if (await confirmDialog({ title: 'Salir del examen', body: 'Se perderán las respuestas de este intento.', confirm: 'Salir', danger: true })) onExit() }}>Salir</button>
      </div>
      <div className="progress mb"><span style={{ width: `${((i + 1) / qs.length) * 100}%` }} /></div>
      <div className="card">
        <QuestionView key={q.id} q={q} given={answers[q.id] ?? null} onAnswer={g => setAnswers(a => ({ ...a, [q.id]: g }))} reveal={mode === 'aprendizaje'} />
      </div>
      <div className="row between mt">
        <button className="btn ghost" disabled={i === 0} onClick={() => setI(i - 1)}>← Anterior</button>
        <span className="small muted">{answered}/{qs.length} respondidas</span>
        {i < qs.length - 1 ? <button className="btn blue" onClick={() => setI(i + 1)}>Siguiente →</button> : <button className="btn primary" onClick={finish}>Terminar y corregir</button>}
      </div>
    </div>
  )
}

function ExamResult({ attempt, qs, onExit, onRetry }: { attempt: ExamAttempt; qs: Question[]; onExit: () => void; onRetry: () => void }) {
  const correct = attempt.answers.filter(a => a.correct).length
  const g = grade10(correct, qs.length)
  return (
    <div style={{ maxWidth: 900 }}>
      <PageHead eyebrow="Resultado" title={`Tu nota: ${fmtScore(g.score)} sobre 10 · ${g.label}`} actions={<button className="btn primary" onClick={onExit}>Volver a exámenes</button>}>
        Tiempo: {minutes(attempt.durationSec)}.
      </PageHead>
      <div className="mb">
        <ScoreCard correct={correct} total={qs.length} onRetry={onRetry}
          mistakes={qs.map((q, k) => ({ q, a: attempt.answers[k] })).filter(x => !x.a.correct).map(x => ({ q: x.q, given: x.a.given }))} />
      </div>
      <h2>Revisión</h2>
      <div className="stack">
        {qs.map((q, k) => {
          const a = attempt.answers[k]
          return (
            <div key={q.id} className="card flat" style={{ borderLeft: `3px solid ${a.correct ? 'var(--green)' : 'var(--red)'}` }}>
              <div style={{ fontWeight: 600 }}>{k + 1}. {q.prompt}</div>
              <div className="small mt-s">Tu respuesta: <b className={a.correct ? 'pos' : 'neg'}>{a.given}</b>{!a.correct && q.type !== 'open' && <> · Correcta: <b>{correctLabel(q)}</b></>}</div>
              <p className="small muted" style={{ margin: '6px 0 0' }}>{q.explanation}</p>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function ExamHistory() {
  const exams = useStore(s => s.exams)
  const full = exams.filter(e => !e.area.startsWith('leccion:'))
  const weak = useMemo(() => {
    const per = new Map<string, { ok: number; n: number }>()
    for (const a of exams) for (const r of a.answers) {
      const q = QUESTION_BANK.find(x => x.id === r.questionId); if (!q?.lesson) continue
      const p = per.get(q.lesson) ?? { ok: 0, n: 0 }; p.n++; if (r.correct) p.ok++; per.set(q.lesson, p)
    }
    return [...per.entries()].map(([id, p]) => ({ lesson: getLesson(id)!, rate: p.ok / p.n, n: p.n })).filter(x => x.lesson).sort((a, b) => a.rate - b.rate)
  }, [exams])
  if (exams.length === 0) return <Empty icon="check" title="Sin exámenes todavía">Cuando hagas un examen o las preguntas de una lección, verás aquí tu evolución.</Empty>
  return (
    <div className="grid g2">
      <div className="card">
        <h2>Evolución de puntuaciones</h2>
        {full.length < 2 ? <p className="small muted">Haz al menos 2 exámenes para ver la evolución.</p> :
          <LineChart series={[{ name: 'Puntuación', values: full.map(e => e.score * 10), color: 'var(--blue)' }]} format={v => fmtScore(Math.round(v * 10) / 10) + '/10'} xLabel="Examen" ariaLabel="Evolución de la puntuación" height={200} />}
        <div className="table-wrap mt"><table>
          <thead><tr><th>Fecha</th><th>Área</th><th>Modo</th><th className="r">Nota</th><th></th></tr></thead>
          <tbody>{[...exams].reverse().slice(0, 30).map(e => <tr key={e.id}><td>{dateTime(e.date)}</td><td>{e.area.startsWith('leccion:') ? 'Lección: ' + (getLesson(e.area.slice(8))?.title ?? '') : e.area === 'todas' ? 'Todas' : AREA_LABEL[e.area]}</td><td>{e.mode}</td><td className={'r ' + (e.score >= 0.65 ? 'pos' : e.score >= 0.5 ? '' : 'neg')}><b>{fmtScore(Math.round(e.score * 100) / 10)}</b>/10 <span className="xs muted">{grade10(Math.round(e.score * 1000), 1000).label}</span></td>
            <td><button className="btn ghost sm icon-btn" aria-label="Borrar este intento" title="Borrar este intento" onClick={async () => { if (await confirmDialog({ title: 'Borrar intento', body: 'Se borra este intento de tu historial (por ejemplo, si fue una prueba). Puedes volver a hacerlo cuando quieras.', confirm: 'Borrar', danger: true })) { setState(s => ({ ...s, exams: s.exams.filter(x => x.id !== e.id) })); toast('Intento borrado') } }}><Icon name="trash" /></button></td></tr>)}</tbody>
        </table></div>
      </div>
      <div className="card">
        <h2>Conceptos por lección</h2>
        <p className="small muted">Porcentaje de aciertos acumulado. Por debajo del 70 % se recomienda repasar.</p>
        <div className="stack" style={{ gap: 6 }}>
          {weak.map(w => (
            <a key={w.lesson.id} className="search-result" href={href(`/academia/leccion/${w.lesson.id}`)}>
              <span className={'badge ' + (w.rate >= 0.7 ? 'green' : 'red')}>{pct(w.rate, 0)}</span>
              <span style={{ flex: 1 }}>{w.lesson.title}</span><span className="xs muted">{w.n} resp.</span>
            </a>
          ))}
        </div>
      </div>
    </div>
  )
}

function Flashcards() {
  const cards = useStore(s => s.cards)
  const [flip, setFlip] = useState(false)
  const [scope, setScope] = useState<'pendientes' | 'todas'>('pendientes')
  const due = GLOSSARY.filter(t => scope === 'todas' || isDue(cards[t.id]))
  const card = due[0]
  const stats = { nuevas: GLOSSARY.filter(t => !cards[t.id]).length, dominadas: GLOSSARY.filter(t => (cards[t.id]?.box ?? 0) >= 4).length, pendientes: GLOSSARY.filter(t => isDue(cards[t.id])).length }
  const grade = (g: Grade) => {
    setState(s => ({ ...s, cards: { ...s.cards, [card.id]: review(s.cards[card.id], g) } }))
    setFlip(false)
  }
  return (
    <div className="grid g2">
      <div className="card stack">
        <div className="row"><button className="chip" aria-pressed={scope === 'pendientes'} onClick={() => setScope('pendientes')}>Pendientes hoy ({stats.pendientes})</button><button className="chip" aria-pressed={scope === 'todas'} onClick={() => setScope('todas')}>Repasar todas</button></div>
        {!card ? <Empty icon="check" title="¡Al día!">No tienes tarjetas pendientes hoy. Vuelve mañana: la repetición espaciada funciona mejor en sesiones cortas y frecuentes.</Empty> : (
          <>
            <button className="card" onClick={() => setFlip(f => !f)} style={{ minHeight: 200, display: 'grid', placeItems: 'center', textAlign: 'center', cursor: 'pointer', font: 'inherit', color: 'inherit', background: 'linear-gradient(160deg, var(--card-2), var(--card))' }} aria-label={flip ? 'Ocultar definición' : 'Mostrar definición'}>
              {!flip ? <div><div className="xs muted">¿Qué significa?</div><h2 style={{ fontSize: '1.5rem' }}>{card.term}</h2><div className="xs muted">Pulsa para ver la definición</div></div>
                : <div><h3>{card.term}</h3><p style={{ margin: 0 }}>{card.def}</p></div>}
            </button>
            {flip ? (
              <div className="grid g3">
                <button className="btn danger" onClick={() => grade('again')}>No lo sabía</button>
                <button className="btn" onClick={() => grade('hard')}>Dudé</button>
                <button className="btn primary" onClick={() => grade('good')}>Lo sabía</button>
              </div>
            ) : <button className="btn" onClick={() => setFlip(true)}>Mostrar respuesta</button>}
            <p className="xs muted" style={{ margin: 0 }}>Quedan {due.length} tarjetas en esta sesión.</p>
          </>
        )}
      </div>
      <div className="card stack">
        <h2>Tu memoria</h2>
        <div className="grid g3">
          <div><div className="xs muted">Sin estudiar</div><b className="num">{stats.nuevas}</b></div>
          <div><div className="xs muted">Pendientes hoy</div><b className="num">{stats.pendientes}</b></div>
          <div><div className="xs muted">Dominadas (caja ≥ 4)</div><b className="num">{stats.dominadas}</b></div>
        </div>
        <p className="small muted">Sistema Leitner: cada acierto sube la tarjeta de caja y alarga el tiempo hasta el siguiente repaso (1, 3, 7, 16 y 35 días). Un fallo la devuelve a la caja 1.</p>
      </div>
    </div>
  )
}
