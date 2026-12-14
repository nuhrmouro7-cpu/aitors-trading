import { useMemo, useState } from 'react'
import { setState, useStore } from '../lib/store'
import { PageHead, Progress, toast } from '../components/ui'
import { Icon } from '../components/Icon'
import { WelcomeTalk } from '../components/WelcomeTalk'
import { ROUTE, getLesson, unitOf } from '../data/academy'
import { COURSE_TARGET_LESSONS, MARKET_LESSONS_MAP, daysText, programStatus } from '../lib/program'
import { href } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import { date } from '../lib/format'
import type { StudyProgram } from '../lib/types'

const SLOT: Record<string, string> = { 'mañana': 'por la mañana', 'mediodía': 'a mediodía', tarde: 'por la tarde', noche: 'por la noche' }

function statusText(diff: number, weeksElapsed: number): { text: string; tone: string } {
  if (weeksElapsed === 0) return { text: 'Primera semana: aún no hay retraso posible. ¡A por ello!', tone: '' }
  if (diff >= 2) return { text: `Vas adelantado: ${diff} lecciones por delante de tu plan.`, tone: 'ok' }
  if (diff >= 0) return { text: 'Vas al día con tu plan.', tone: 'ok' }
  if (diff >= -2) return { text: `Vas ${-diff === 1 ? 'una lección' : `${-diff} lecciones`} por detrás. Nada grave: se recupera en una sesión.`, tone: 'warn' }
  return { text: `Vas ${-diff} lecciones por detrás. Sin agobios: si el ritmo no encaja con tu vida, rehaz la charla y lo ajustamos.`, tone: 'warn' }
}

/** Lecciones que tocan esta semana: las siguientes de la ruta, hasta completar el ritmo semanal. */
function useWeek(p: StudyProgram | undefined) {
  const completed = useStore(s => s.academy.completed)
  return useMemo(() => {
    if (!p) return null
    const st = programStatus(p, completed)
    const pending = ROUTE.filter(id => !completed[id])
    const left = Math.max(0, st.perWeek - st.doneThisWeek)
    return { st, todo: pending.slice(0, left), favs: new Set(p.markets.flatMap(m => MARKET_LESSONS_MAP[m] ?? [])) }
  }, [p, completed])
}

export function ProgramPage() {
  usePageContext({ section: 'Mi programa' })
  const profile = useStore(s => s.profile)
  const p = profile.program
  const [redo, setRedo] = useState(false)
  const [confirm, setConfirm] = useState(false)
  const week = useWeek(p)

  const save = (name: string, prog: StudyProgram) => {
    setState(s => ({ ...s, profile: { ...s.profile, name, program: s.profile.program ? { ...prog, createdAt: s.profile.program.createdAt } : prog } }))
    setRedo(false); setConfirm(false)
    toast('Programa guardado')
  }

  if (!p || redo) {
    return (
      <div style={{ maxWidth: 760 }}>
        <PageHead eyebrow="Empieza aquí" title={p ? 'Rehacer la charla de bienvenida' : 'Charla de bienvenida'}>
          Unas preguntas rápidas sobre tus metas y tu tiempo. Con tus respuestas la web monta tu programa y lo recuerda.
        </PageHead>
        <WelcomeTalk defaultName={profile.name} onDone={save} />
        {p && <button className="btn ghost sm mt-s" onClick={() => setRedo(false)}>Cancelar y dejar mi programa como estaba</button>}
      </div>
    )
  }

  const { st, todo, favs } = week!
  const status = statusText(st.diff, st.weeksElapsed)
  return (
    <div>
      <PageHead eyebrow="Tu plan de estudio" title={`El programa de ${profile.name}`}
        actions={todo[0] && <a className="btn primary" href={href(`/academia/leccion/${todo[0]}`)}><Icon name="play" /> Estudiar ahora</a>}>
        Hecho a partir de tu charla de bienvenida del {date(p.createdAt)}.
      </PageHead>

      <div className="card mb" style={{ background: 'linear-gradient(120deg, var(--card-2), var(--card))' }}>
        <div className="eyebrow">Tu meta</div>
        <h2 style={{ margin: '2px 0 6px' }}>«{p.goal || 'Aprender trading paso a paso'}»</h2>
        {p.why && <p className="small muted" style={{ margin: 0 }}><b>Por qué:</b> {p.why}</p>}
        {p.success && <p className="small muted" style={{ margin: '4px 0 0' }}><b>Sabré que lo he conseguido cuando:</b> {p.success}</p>}
      </div>

      <div className="grid g2">
        <div className="card stack">
          <h3 style={{ margin: 0 }}>Tu horario</h3>
          <p style={{ margin: 0 }}>Estudias <b>{daysText(p.days)}</b>, unos <b>{p.minutesPerDay} minutos</b> {SLOT[p.timeSlot] ?? ''}.</p>
          <p className="small" style={{ margin: 0 }}>Eso son unas <b>{st.perWeek} lecciones a la semana</b> (cada una con su ejercicio y su test, unos 25 minutos).</p>
          <div className={'callout small ' + (st.todayIsStudyDay ? 'ok' : '')}><p>{st.todayIsStudyDay ? 'Hoy te toca estudiar. Empieza por la charla diaria y luego la lección.' : 'Hoy es día de descanso según tu plan. Si te apetece, un repaso de 5 minutos con las tarjetas.'}</p></div>
        </div>
        <div className="card stack">
          <h3 style={{ margin: 0 }}>Cómo vas</h3>
          <div className="row between small"><span>Lecciones hechas</span><b className="num">{st.done} de {COURSE_TARGET_LESSONS}</b></div>
          <Progress value={st.done / COURSE_TARGET_LESSONS} label="Avance del curso" />
          <div className="row between small"><span>Esta semana</span><b className="num">{Math.min(st.doneThisWeek, st.perWeek)} de {st.perWeek}</b></div>
          <Progress value={Math.min(1, st.doneThisWeek / st.perWeek)} label="Avance de la semana" />
          <div className={'callout small ' + status.tone}><p>{status.text}</p></div>
          <p className="xs muted" style={{ margin: 0 }}>A este ritmo terminarías el curso completo ({ROUTE.length >= COURSE_TARGET_LESSONS ? `${ROUTE.length} lecciones` : `unas ${COURSE_TARGET_LESSONS} lecciones; ${ROUTE.length} ya publicadas`}) hacia el <b>{date(st.finish.toISOString())}</b>.</p>
        </div>
      </div>

      <div className="card mt">
        <div className="card-head"><h3>Lo que toca esta semana</h3><span className="badge">{todo.length ? `${todo.length} pendientes` : 'Semana completada'}</span></div>
        {todo.length ? (
          <ol className="unit-list">
            {todo.map((id, k) => {
              const l = getLesson(id)!
              const u = unitOf(id)
              return (
                <li key={id} className={k === 0 ? 'next' : ''}>
                  <a href={href(`/academia/leccion/${id}`)}>
                    <Icon name={l.module === 'psicologia' ? 'brain' : 'book'} />
                    <span>{l.title}</span>
                    {favs.has(id) && <span className="badge green">Te interesa</span>}
                    <span className="xs muted" style={{ marginLeft: 'auto' }}>{u ? `Tema ${u.index + 1}` : ''} · {l.minutes} min</span>
                  </a>
                </li>
              )
            })}
          </ol>
        ) : <p className="small muted">¡Has hecho las {st.perWeek} lecciones de esta semana! Puedes adelantar o repasar en <a href={href('/examenes')}>Exámenes y repaso</a>.</p>}
      </div>

      <div className="grid g2 mt">
        <div className="card stack">
          <h3 style={{ margin: 0 }}>Lo que me contaste</h3>
          {p.experience && <p className="small" style={{ margin: 0 }}><b>Experiencia:</b> {p.experience}</p>}
          {p.markets.length > 0 && <p className="small" style={{ margin: 0 }}><b>Mercados que te interesan:</b> {p.markets.join(', ')}. Sus lecciones salen marcadas.</p>}
          {p.worry && <p className="small" style={{ margin: 0 }}><b>Lo que te preocupa:</b> {p.worry}</p>}
          {p.ifSkip && <p className="small" style={{ margin: 0 }}><b>Si un día no puedes:</b> {p.ifSkip}</p>}
        </div>
        <div className="card stack">
          <h3 style={{ margin: 0 }}>¿Ha cambiado algo?</h3>
          <p className="small muted" style={{ margin: 0 }}>Si cambia tu horario o tu meta, repite la charla. Tu progreso no se pierde.</p>
          {!confirm ? <button className="btn" onClick={() => setConfirm(true)}><Icon name="edit" /> Rehacer la charla</button> : (
            <div className="row"><button className="btn primary sm" onClick={() => setRedo(true)}>Sí, rehacerla</button><button className="btn ghost sm" onClick={() => setConfirm(false)}>No</button></div>
          )}
        </div>
      </div>
    </div>
  )
}

/** Tarjeta resumen para el inicio. */
export function ProgramCard() {
  const p = useStore(s => s.profile.program)
  const week = useWeek(p)
  if (!p || !week) {
    return (
      <div className="callout mb row between" style={{ alignItems: 'center' }}>
        <p style={{ margin: 0 }}><b>Empieza por aquí: charla de bienvenida (3 min).</b> Cuéntame tus metas y tu tiempo y te preparo tu programa.</p>
        <a className="btn sm primary" href={href('/mi-programa')}><Icon name="target" /> Empezar</a>
      </div>
    )
  }
  const { st } = week
  return (
    <a className="card mb row between" href={href('/mi-programa')} style={{ color: 'inherit', textDecoration: 'none', alignItems: 'center' }}>
      <div style={{ minWidth: 0 }}>
        <div className="eyebrow">Tu meta</div>
        <b>«{p.goal || 'Aprender trading paso a paso'}»</b>
        <div className="small muted">Esta semana: {Math.min(st.doneThisWeek, st.perWeek)} de {st.perWeek} lecciones · {st.todayIsStudyDay ? 'hoy toca estudiar' : 'hoy descansas'}</div>
      </div>
      <span className="btn sm ghost">Mi programa <Icon name="chevron" /></span>
    </a>
  )
}
