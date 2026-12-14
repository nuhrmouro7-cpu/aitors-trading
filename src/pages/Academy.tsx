import { ScoreCard } from '../components/ScoreCard'
import { fmtScore, grade10 } from '../lib/grade'
import { annotate } from '../data/plain'
import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { MODULES, lessonsOf, getLesson, ROUTE, moduleOf, UNITS, unitOf, LEVEL_TITLES } from '../data/academy'
import { getTerm } from '../data/glossary'
import type { Question } from '../data/types'
import { setState, useStore } from '../lib/store'
import { PageHead, Progress, FavButton, toast, confirmDialog } from '../components/ui'
import { Icon } from '../components/Icon'
import { Exercise } from '../components/Exercises'
import { QuestionView, isCorrect, givenLabel, type Given } from '../components/Question'
import { href, navigate } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import { date, uid, dayKey } from '../lib/format'
import { NotFound } from './Pending'
import { ListenButton } from '../components/Speech'
import { ProgramCard } from './Program'
import { motivationFor, pick, DONE } from '../data/motivation'
import { programStatus } from '../lib/program'

export function AcademyPage() {
  usePageContext({ section: 'Aitors Academy' })
  const completed = useStore(s => s.academy.completed)
  const nextId = ROUTE.find(id => !completed[id])
  const doneTotal = ROUTE.filter(id => completed[id]).length
  return (
    <div>
      <PageHead eyebrow="Formación" title="Aitors Academy" actions={nextId && <a className="btn primary" href={href(`/academia/leccion/${nextId}`)}><Icon name="play" /> Continuar</a>}>
        Curso por temas. La psicología va dentro de cada tema, justo después de lo que acabas de aprender. {doneTotal} de {ROUTE.length} lecciones hechas.
      </PageHead>
      <DailyTalkReminder />
      <ProgramCard />
      <div className="stack">
        {UNITS.map((u, ui) => {
          const done = u.lessons.filter(id => completed[id]).length
          const newLevel = ui === 0 || UNITS[ui - 1].level !== u.level
          return (
            <div key={u.id} className="stack" style={{ gap: 10 }}>
            {newLevel && <h2 className={ui === 0 ? '' : 'mt'} style={{ marginBottom: 0 }}>{LEVEL_TITLES[u.level] ?? `Nivel ${u.level}`}</h2>}
            <div className="card">
              <div className="row between" style={{ alignItems: 'flex-start' }}>
                <div>
                  <div className="xs muted">Tema {ui + 1}</div>
                  <h2 style={{ margin: 0 }}>{u.title}</h2>
                  <div className="small muted">{u.goal}</div>
                </div>
                <div style={{ width: 140 }}><div className="small muted num" style={{ textAlign: 'right' }}>{done}/{u.lessons.length}</div><Progress value={done / u.lessons.length} label={u.title} /></div>
              </div>
              <ol className="unit-list">
                {u.lessons.map(id => {
                  const l = getLesson(id)!
                  const psy = l.module === 'psicologia'
                  return (
                    <li key={id} className={(completed[id] ? 'done ' : '') + (id === nextId ? 'next' : '')}>
                      <a href={href(`/academia/leccion/${id}`)}>
                        <Icon name={completed[id] ? 'check' : psy ? 'brain' : 'book'} />
                        <span>{l.title}</span>
                        {psy && <span className="badge psy">Psicología</span>}
                        <span className="xs muted" style={{ marginLeft: 'auto' }}>{id === nextId ? 'Siguiente' : `${l.minutes} min`}</span>
                      </a>
                    </li>
                  )
                })}
              </ol>
            </div>
            </div>
          )
        })}
      </div>
      {MODULES.some(m => m.status === 'pendiente') && <>
      <h2 className="mt">Próximos niveles</h2>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
        {MODULES.filter(m => m.status === 'pendiente').map(m => (
          <a key={m.id} className="card" href={href(`/academia/modulo/${m.id}`)} style={{ color: 'inherit', textDecoration: 'none' }}>
            <div className="xs muted">{m.level}</div>
            <h3 style={{ margin: '2px 0' }}>{m.title.replace(/^Nivel \d · /, '')}</h3>
            <span className="badge amber">En preparación</span>
          </a>
        ))}
      </div>
      </>}
    </div>
  )
}

/** Paso fijo antes de estudiar: la charla diaria, si hoy no se ha hecho. */
export function DailyTalkReminder() {
  const last = useStore(s => s.psychology.checkins[0]?.date)
  if (last && dayKey(new Date(last)) === dayKey(new Date())) return null
  return (
    <div className="callout mb row between" style={{ alignItems: 'center' }}>
      <p style={{ margin: 0 }}><b>Antes de estudiar: charla de 1 minuto.</b> Cómo estás hoy, qué te frena y qué quieres conseguir.</p>
      <a className="btn sm primary" href={href('/psicologia/chequeo')}><Icon name="brain" /> Empezar la charla</a>
    </div>
  )
}

export function ModulePage({ id }: { id: string }) {
  const m = moduleOf(id)
  usePageContext({ section: 'Aitors Academy', detail: m?.title })
  const completed = useStore(s => s.academy.completed)
  if (!m) return <NotFound />
  const ls = lessonsOf(m.id)
  return (
    <div>
      <a className="small" href={href('/academia')}>← Aitors Academy</a>
      <PageHead eyebrow={m.level} title={m.title}>{m.description}</PageHead>
      {m.status === 'pendiente' ? (
        <div className="card">
          <div className="callout warn mb"><p><b>Módulo pendiente de desarrollo (fase 3).</b> Estos son los temas que incluirá. No se publicará contenido de relleno: cada lección tendrá explicación, ejercicios, preguntas y fuentes verificables.</p></div>
          <div className="grid gauto">{m.pendingTopics!.map(t => <div key={t} className="checkline" style={{ cursor: 'default' }}><Icon name="clock" /> {t}</div>)}</div>
        </div>
      ) : (
        <div className="stack">
          {ls.map((l, i) => (
            <a key={l.id} className="card row between" href={href(`/academia/leccion/${l.id}`)} style={{ color: 'inherit', textDecoration: 'none' }}>
              <div className="row" style={{ gap: 12, flex: 1, minWidth: 0 }}>
                <span className={'badge ' + (completed[l.id] ? 'green' : '')}>{completed[l.id] ? <Icon name="check" /> : i + 1}</span>
                <div style={{ minWidth: 0 }}><b>{l.title}</b><div className="small muted">{l.objective}</div></div>
              </div>
              <span className="small muted">{l.minutes} min</span>
            </a>
          ))}
        </div>
      )}
    </div>
  )
}

export function LessonPage({ id }: { id: string }) {
  const l = getLesson(id)
  usePageContext({ section: 'Lección', detail: l?.title })
  const completedAt = useStore(s => s.academy.completed[id])
  const quiz = useStore(s => s.academy.quiz[id])
  const [round, setRound] = useState(0)
  const [view, setView] = useState<'pasos' | 'todo'>(() => (localStorage.getItem('aitors:lesson-view') as 'pasos' | 'todo') || 'pasos')
  useEffect(() => { localStorage.setItem('aitors:lesson-view', view) }, [view])
  useEffect(() => { if (l) setState(s => s.academy.lastLesson === id ? s : ({ ...s, academy: { ...s.academy, lastLesson: id } })) }, [id, l])
  if (!l) return <NotFound />
  const idx = ROUTE.indexOf(l.id)
  const prev = idx > 0 ? getLesson(ROUTE[idx - 1]) : undefined
  const next = idx < ROUTE.length - 1 ? getLesson(ROUTE[idx + 1]) : undefined
  const mod = moduleOf(l.module)!

  // Explicación entre paréntesis la primera vez que aparece cada concepto en la lección.
  const seen = new Set<number>()
  const t = (text: string) => annotate(text, seen).map((p, i) => typeof p === 'string' ? p : <span key={i}>{p.text} <span className="plain-def">({p.plain})</span></span>)

  const objectiveN = t(l.objective)
  const simpleN = l.simple.map(t)
  const exampleN = l.example.body.map(t)
  const caseN = l.caseStudy?.body.map(t)
  const mistakesN = l.mistakes.map(t)
  const summaryN = l.summary.map(t)
  const technicalN = l.technical.map(t)
  const quick = l.questions.find(q => q.type === 'tf' || q.type === 'mc')

  const cards: { key: string; icon: string; title: string; speak: string; body: ReactNode }[] = [
    ...l.simple.map((p, i) => ({ key: 's' + i, icon: 'book', title: `Explicación · ${i + 1} de ${l.simple.length}`, speak: p, body: <p className="lead-p">{simpleN[i]}</p> })),
    ...(quick ? [{ key: 'q', icon: 'check', title: 'Pregunta rápida', speak: quick.prompt, body: <QuickQuestion key={l.id} q={{ ...quick, area: l.module, lesson: l.id }} /> }] : []),
    { key: 'e', icon: 'info', title: `Ejemplo: ${l.example.title}`, speak: l.example.body.join(' '), body: <>{exampleN.map((p, i) => <p key={i}>{p}</p>)}</> },
    ...(l.exercise ? [{ key: 'x', icon: 'calc', title: 'Ahora tú: ejercicio', speak: 'Ejercicio interactivo. Prueba a cambiar los valores y mira qué pasa.', body: <Exercise key={round} id={l.exercise} /> }] : []),
    ...(l.caseStudy && caseN ? [{ key: 'c', icon: 'info', title: `Caso real: ${l.caseStudy.title}`, speak: l.caseStudy.body.join(' '), body: <>{caseN.map((p, i) => <p key={i}>{p}</p>)}</> }] : []),
    { key: 'm', icon: 'alert', title: 'Errores que debes evitar', speak: l.mistakes.join('. '), body: <ul>{mistakesN.map((m, i) => <li key={i}>{m}</li>)}</ul> },
    { key: 'r', icon: 'list', title: 'Lo que te tienes que llevar', speak: l.summary.join('. '), body: <ul>{summaryN.map((m, i) => <li key={i}>{m}</li>)}</ul> },
  ]
  const wholeText = [l.objective, ...l.simple, 'Ejemplo. ' + l.example.title, ...l.example.body, 'Resumen.', ...l.summary].join(' ')

  const complete = () => {
    setState(s => ({ ...s, academy: { ...s.academy, completed: { ...s.academy.completed, [l.id]: new Date().toISOString() } } }))
    toast(pick(DONE, l.id + dayKey()))
  }

  return (
    <article className="prose" style={{ maxWidth: 900 }}>
      <div className="row small"><a href={href('/academia')}>Academia</a><span className="muted">/</span><a href={href(`/academia/modulo/${mod.id}`)}>{mod.title}</a></div>
      <PageHead eyebrow={`${unitOf(l.id) ? `Tema ${unitOf(l.id)!.index + 1} · ${unitOf(l.id)!.unit.title}` : mod.title}${l.module === 'psicologia' ? ' · Psicología' : ''} · ${l.minutes} min`} title={l.title} actions={<FavButton fav={{ type: 'lesson', id: l.id }} />} />
      {!completedAt && <Motivation lessonId={l.id} />}
      <div className="callout"><p><b>Objetivo:</b> {objectiveN}</p></div>
      {completedAt && <p className="small pos mt-s"><Icon name="check" /> Completada el {date(completedAt)}{quiz ? ` · nota de las preguntas: ${fmtScore(grade10(quiz.correct, quiz.total).score)}/10 (${grade10(quiz.correct, quiz.total).label.toLowerCase()})` : ''}</p>}
      <div className="row between mt-s">
        <div className="row" role="group" aria-label="Forma de ver la lección">
          <button className="chip" aria-pressed={view === 'pasos'} onClick={() => setView('pasos')}>Paso a paso</button>
          <button className="chip" aria-pressed={view === 'todo'} onClick={() => setView('todo')}>Todo seguido</button>
        </div>
        {view === 'todo' && <ListenButton text={wholeText} label="Escuchar la lección" />}
      </div>

      {view === 'pasos' ? <LessonSteps key={l.id + round} cards={cards} /> : <>
        <section className="lesson-section"><h2><Icon name="book" /> Explicación</h2>{simpleN.map((p, i) => <p key={i}>{p}</p>)}</section>
        <section className="lesson-section card"><h2><Icon name="info" /> Ejemplo: {l.example.title}</h2>{exampleN.map((p, i) => <p key={i}>{p}</p>)}</section>
        {l.exercise && <section className="lesson-section"><h2><Icon name="calc" /> Ejercicio interactivo</h2><Exercise key={round} id={l.exercise} /></section>}
        {l.caseStudy && caseN && <section className="lesson-section card"><h2>Caso de estudio: {l.caseStudy.title}</h2>{caseN.map((p, i) => <p key={i}>{p}</p>)}</section>}
        <section className="lesson-section"><h2><Icon name="alert" /> Errores habituales</h2><ul>{mistakesN.map((m, i) => <li key={i}>{m}</li>)}</ul></section>
        <section className="lesson-section"><h2><Icon name="list" /> Resumen</h2><ul>{summaryN.map((m, i) => <li key={i}>{m}</li>)}</ul></section>
      </>}
      <details className="lesson-section card"><summary><b>Para saber más (opcional)</b> <span className="small muted">· datos, estudios y detalles; no hace falta para seguir</span></summary>{technicalN.map((p, i) => <p key={i}>{p}</p>)}</details>
      <section className="lesson-section"><h2><Icon name="book" /> Glosario</h2>
        <div className="stack" style={{ gap: 6 }}>{l.glossary.map(g => { const t = getTerm(g); return t ? <div key={g} className="small"><a href={href(`/glosario?${g}`)}><b>{t.term}</b></a>: {t.def}</div> : null })}</div>
      </section>
      <section className="lesson-section" id="preguntas"><h2><Icon name="check" /> Preguntas de comprobación</h2>
        <LessonQuiz key={l.id + round} lessonId={l.id} questions={l.questions.map(q => ({ ...q, area: l.module, lesson: l.id }))} />
      </section>
      <section className="lesson-section"><h2><Icon name="link" /> Fuentes</h2>
        <ul className="small">{l.sources.map((s, i) => <li key={i}>{s.url ? <a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a> : s.name}{s.note ? <span className="muted"> — {s.note}</span> : null}</li>)}</ul>
        <p className="xs muted">Contenido educativo, no asesoramiento financiero.</p>
      </section>

      <NoteBox lessonId={l.id} lessonTitle={l.title} />

      <div className="card row between mt" style={{ position: 'sticky', bottom: 12, zIndex: 5 }}>
        {prev ? <a className="btn ghost" href={href(`/academia/leccion/${prev.id}`)}>← Anterior</a> : <span />}
        <div className="row">
          {!completedAt ? <button className="btn primary" onClick={complete}><Icon name="check" /> Marcar como completada</button>
            : <button className="btn ghost sm" onClick={async () => {
              if (!await confirmDialog({ title: 'Repetir la lección', body: 'Se borra lo que hiciste en esta lección (completada, nota de las preguntas y ejercicio) para hacerla de nuevo desde cero. Tus apuntes no se tocan.', confirm: 'Borrar y repetir' })) return
              setState(s => { const c = { ...s.academy.completed }; delete c[l.id]; const q = { ...s.academy.quiz }; delete q[l.id]; return { ...s, academy: { ...s.academy, completed: c, quiz: q } } })
              setRound(r => r + 1); window.scrollTo({ top: 0, behavior: 'smooth' }); toast('Lección reiniciada. ¡A por ella!')
            }}><Icon name="replay" /> Repetir lección</button>}
          {next && <button className="btn blue" onClick={() => { if (!completedAt) complete(); navigate(`/academia/leccion/${next.id}`) }}>Continuar <Icon name="chevron" /></button>}
        </div>
      </div>
    </article>
  )
}

function LessonQuiz({ lessonId, questions }: { lessonId: string; questions: Question[] }) {
  const [answers, setAnswers] = useState<Record<string, Given>>({})
  const [attempt, setAttempt] = useState(0)
  const answered = questions.filter(q => answers[q.id] !== undefined && answers[q.id] !== null).length
  const correct = questions.filter(q => isCorrect(q, answers[q.id] ?? null)).length
  const [saved, setSaved] = useState(false)
  useEffect(() => {
    if (saved || answered < questions.length) return
    setSaved(true)
    setState(s => ({
      ...s,
      academy: { ...s.academy, quiz: { ...s.academy.quiz, [lessonId]: { correct, total: questions.length, date: new Date().toISOString() } } },
      exams: [...s.exams, {
        id: uid('x'), date: new Date().toISOString(), area: 'leccion:' + lessonId, mode: 'aprendizaje', difficulty: 0,
        score: correct / questions.length, durationSec: 0,
        answers: questions.map(q => ({ questionId: q.id, correct: isCorrect(q, answers[q.id] ?? null), given: givenLabel(q, answers[q.id] ?? null) })),
      }],
    }))
  }, [answered, questions, saved, correct, lessonId, answers])
  const retry = () => { setAnswers({}); setSaved(false); setAttempt(a => a + 1); document.getElementById('preguntas')?.scrollIntoView({ behavior: 'smooth' }) }
  return (
    <div className="stack">
      {questions.map((q, i) => <div key={q.id + attempt} className="card flat"><QuestionView q={q} index={i} given={answers[q.id] ?? null} onAnswer={g => setAnswers(a => ({ ...a, [q.id]: g }))} reveal /></div>)}
      {answered < questions.length && <p className="small muted" style={{ margin: 0 }}>Responde las {questions.length} preguntas y verás tu nota sobre 10.</p>}
      {answered === questions.length && <ScoreCard correct={correct} total={questions.length} sameLesson={lessonId} onRetry={retry}
        mistakes={questions.filter(q => !isCorrect(q, answers[q.id] ?? null)).map(q => ({ q, given: givenLabel(q, answers[q.id] ?? null) }))} />}
    </div>
  )
}

function NoteBox({ lessonId, lessonTitle }: { lessonId: string; lessonTitle: string }) {
  const notes = useStore(s => s.notes)
  const existing = useMemo(() => notes.find(n => n.links.some(k => k.type === 'lesson' && k.id === lessonId)), [notes, lessonId])
  const [text, setText] = useState(existing?.body ?? '')
  useEffect(() => { setText(existing?.body ?? '') }, [existing?.id, lessonId]) // eslint-disable-line react-hooks/exhaustive-deps
  const save = () => {
    const now = new Date().toISOString()
    setState(s => existing
      ? { ...s, notes: s.notes.map(n => n.id === existing.id ? { ...n, body: text, updatedAt: now } : n) }
      : { ...s, notes: [{ id: uid('n'), title: `Apuntes: ${lessonTitle}`, body: text, folder: 'Lecciones', tags: ['lección'], favorite: false, links: [{ type: 'lesson', id: lessonId, label: lessonTitle }], images: [], createdAt: now, updatedAt: now }, ...s.notes] })
    toast('Apuntes guardados en tu cuaderno')
  }
  return (
    <section className="lesson-section card">
      <div className="card-head"><h2 style={{ margin: 0 }}><Icon name="notebook" /> Mis apuntes de esta lección</h2>{existing && <a className="small" href={href(`/cuaderno?${existing.id}`)}>Abrir en el cuaderno</a>}</div>
      <textarea value={text} onChange={e => setText(e.target.value)} rows={4} placeholder="Escribe con tus palabras lo que has entendido…" />
      <div className="row mt-s"><button className="btn" disabled={!text.trim() || text === existing?.body} onClick={save}>Guardar apuntes</button></div>
    </section>
  )
}


function LessonSteps({ cards }: { cards: { key: string; icon: string; title: string; speak: string; body: ReactNode }[] }) {
  const [i, setI] = useState(0)
  const c = cards[i]
  const last = i === cards.length - 1
  return (
    <section className="lesson-section card step-card" aria-live="polite">
      <div className="row between">
        <h2 style={{ margin: 0 }}><Icon name={c.icon} /> {c.title}</h2>
        <ListenButton text={c.speak} />
      </div>
      <div className="step-dots" aria-hidden="true">{cards.map((x, k) => <span key={x.key} className={k <= i ? 'on' : ''} />)}</div>
      <div className="step-body">{c.body}</div>
      <div className="row between">
        {i > 0 ? <button className="btn ghost" onClick={() => setI(i - 1)}>← Atrás</button> : <span />}
        {!last ? <button className="btn primary" onClick={() => setI(i + 1)}>Siguiente →</button>
          : <a className="btn primary" href="#preguntas" onClick={e => { e.preventDefault(); document.getElementById('preguntas')?.scrollIntoView({ behavior: 'smooth' }) }}>Ir a las preguntas finales ↓</a>}
      </div>
    </section>
  )
}

function QuickQuestion({ q }: { q: Question }) {
  const [given, setGiven] = useState<Given>(null)
  return <QuestionView q={q} given={given} onAnswer={setGiven} reveal />
}

/** Frase de ánimo antes de empezar la lección (cambia según cómo va y cada día). */
function Motivation({ lessonId }: { lessonId: string }) {
  const completed = useStore(s => s.academy.completed)
  const program = useStore(s => s.profile.program)
  const name = useStore(s => s.profile.name)
  const [text] = useState(() => {
    const dates = Object.values(completed).map(d => new Date(d).getTime())
    const last = dates.length ? Math.max(...dates) : undefined
    const st = program ? programStatus(program, completed) : undefined
    const u = unitOf(lessonId)
    return motivationFor({
      lessonId, day: dayKey(), doneCount: dates.length,
      isFirstOfUnit: !!u && u.unit.lessons[0] === lessonId, unitNumber: u ? u.index + 1 : undefined,
      isPsychology: getLesson(lessonId)?.module === 'psicologia',
      daysSinceLast: last ? Math.floor((Date.now() - last) / 86400000) : undefined,
      behind: st ? st.diff < 0 && st.weeksElapsed > 0 : undefined, onTrack: st ? st.diff >= 0 && st.weeksElapsed > 0 : undefined,
      name: name || undefined,
    })
  })
  return <div className="motivation mb-s" role="note"><Icon name="spark" /> <span>{text}</span></div>
}
