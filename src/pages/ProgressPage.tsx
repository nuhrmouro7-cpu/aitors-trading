import { useMemo } from 'react'
import { useStore } from '../lib/store'
import { academicProgress, studyLastDays, disciplineSummary } from '../lib/selectors'
import { PageHead, Progress, Empty, copyText, toast, download } from '../components/ui'
import { BarChart, LineChart } from '../components/Chart'
import { Icon } from '../components/Icon'
import { LESSONS, MODULES, QUESTION_BANK, getLesson } from '../data/academy'
import { GLOSSARY } from '../data/glossary'
import { MARKETS } from '../data/markets'
import { ALL_ITEMS } from '../data/nav'
import { stats } from '../lib/journal'
import { minutes, pct, num, dayKey, date } from '../lib/format'
import { href } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import { setState } from '../lib/store'

export function ProgressPage() {
  usePageContext({ section: 'Mi progreso' })
  const s = useStore(x => x)
  const prog = useMemo(() => academicProgress(s), [s])
  const days = useMemo(() => studyLastDays(s, 14), [s])
  const disc = useMemo(() => disciplineSummary(s), [s])
  const totalStudy = Object.values(s.academy.studySeconds).reduce((a, b) => a + b, 0)
  const mastery = useMemo(() => {
    const per = new Map<string, { ok: number; n: number }>()
    for (const a of s.exams) for (const r of a.answers) {
      const q = QUESTION_BANK.find(x => x.id === r.questionId); if (!q?.lesson) continue
      const p = per.get(q.lesson) ?? { ok: 0, n: 0 }; p.n++; if (r.correct) p.ok++; per.set(q.lesson, p)
    }
    const dominated = [...per.entries()].filter(([, p]) => p.n >= 3 && p.ok / p.n >= 0.8).map(([id]) => getLesson(id)!).filter(Boolean)
    const toReview = [...per.entries()].filter(([, p]) => p.ok / p.n < 0.7).map(([id]) => getLesson(id)!).filter(Boolean)
    return { dominated, toReview }
  }, [s])
  const fullExams = s.exams.filter(e => !e.area.startsWith('leccion:'))
  const cardsDominated = GLOSSARY.filter(t => (s.cards[t.id]?.box ?? 0) >= 4).length

  const report = () => {
    const weekAgo = new Date(); weekAgo.setDate(weekAgo.getDate() - 7)
    const since = dayKey(weekAgo)
    const lessonsWeek = Object.entries(s.academy.completed).filter(([, d]) => d.slice(0, 10) >= since).map(([id]) => getLesson(id)?.title).filter(Boolean)
    const examsWeek = s.exams.filter(e => e.date.slice(0, 10) >= since)
    const studyWeek = days.filter(d => d.day >= since).reduce((a, d) => a + d.seconds, 0)
    const jw = stats(s.journal.filter(j => j.date >= since))
    return [
      `# Informe semanal de Aitors Trading (${date(weekAgo.toISOString())} – ${date(new Date().toISOString())})`,
      '', `- Tiempo de estudio registrado: ${minutes(studyWeek)}`,
      `- Lecciones completadas: ${lessonsWeek.length}${lessonsWeek.length ? ' (' + lessonsWeek.join('; ') + ')' : ''}`,
      `- Exámenes/cuestionarios: ${examsWeek.length}${examsWeek.length ? `, nota media ${pct(examsWeek.reduce((a, e) => a + e.score, 0) / examsWeek.length, 0)}` : ''}`,
      `- Chequeos emocionales: ${disc.checkins} (pausa recomendada: ${disc.pauses})`,
      `- Impulsos registrados: ${disc.impulses} (resistidos: ${disc.resisted})`,
      `- Operaciones en el diario: ${jw.n}${jw.n ? `, dentro del plan ${pct(jw.planRate, 0)}, esperanza ${num(jw.expectancyR)} R` : ''}`,
      `- Lecciones a reforzar: ${mastery.toReview.map(l => l.title).join('; ') || 'ninguna detectada'}`,
      '', 'Nota: informe educativo; las cifras de pocas operaciones no son concluyentes.',
    ].join('\n')
  }

  return (
    <div>
      <PageHead eyebrow="Espacio personal" title="Mi progreso" actions={<>
        <button className="btn" onClick={async () => { const ok = await copyText(report()); toast(ok ? 'Informe copiado: pégalo en Claude para analizarlo' : 'No se pudo copiar', ok ? 'ok' : 'error') }}><Icon name="copy" /> Copiar informe semanal</button>
        <button className="btn" onClick={() => { download(`informe-semanal-${dayKey()}.md`, report(), 'text/markdown'); toast('Informe descargado') }}><Icon name="download" /> Descargar</button>
      </>}>Se mide la comprensión, la constancia y la disciplina. El número de operaciones no cuenta como progreso.</PageHead>
      <div className="grid g4 mb">
        <div className="card kpi"><div className="label">Lecciones</div><div className="value">{prog.done}/{prog.total}</div><Progress value={prog.ratio} label="Lecciones completadas" /></div>
        <div className="card kpi"><div className="label">Tiempo de estudio total</div><div className="value">{minutes(totalStudy)}</div><div className="sub">Medido en lecciones, exámenes y glosario</div></div>
        <div className="card kpi"><div className="label">Exámenes completos</div><div className="value">{fullExams.length}</div><div className="sub">{fullExams.length ? `Media ${pct(fullExams.reduce((a, e) => a + e.score, 0) / fullExams.length, 0)}` : 'Sin exámenes'}</div></div>
        <div className="card kpi"><div className="label">Términos dominados</div><div className="value">{cardsDominated}/{GLOSSARY.length}</div><div className="sub">Tarjetas en caja ≥ 4</div></div>
      </div>
      <div className="grid g2">
        <div className="card"><h3>Estudio en los últimos 14 días (minutos)</h3><BarChart data={days.map(d => ({ label: d.label, value: Math.round(d.seconds / 60) }))} format={v => String(v)} ariaLabel="Minutos de estudio por día" color="var(--green)" /></div>
        <div className="card"><h3>Avance por módulo</h3>
          <div className="stack">{MODULES.map(m => { const b = prog.byModule.find(x => x.id === m.id); return (
            <div key={m.id}><div className="row between small"><a href={href(`/academia/modulo/${m.id}`)}>{m.title}</a><span className="muted">{b ? `${b.done}/${b.total}` : 'Pendiente'}</span></div><Progress value={b && b.total ? b.done / b.total : 0} label={m.title} /></div>
          ) })}</div>
        </div>
        <div className="card"><h3>Conceptos dominados</h3>
          {mastery.dominated.length === 0 ? <p className="small muted">Aparecerán las lecciones con ≥ 80 % de aciertos en al menos 3 respuestas.</p> : <div className="row">{mastery.dominated.map(l => <span key={l.id} className="badge green">{l.title}</span>)}</div>}
          <h3 className="mt">Conceptos a reforzar</h3>
          {mastery.toReview.length === 0 ? <p className="small muted">Ninguno detectado todavía.</p> : <div className="row">{mastery.toReview.map(l => <a key={l.id} className="badge red" href={href(`/academia/leccion/${l.id}`)}>{l.title}</a>)}</div>}
        </div>
        <div className="card"><h3>Evolución en exámenes</h3>
          {fullExams.length < 2 ? <Empty icon="check" title="Pocos datos">Haz al menos 2 exámenes completos.</Empty> : <LineChart series={[{ name: 'Nota', values: fullExams.map(e => e.score * 100), color: 'var(--blue)' }]} format={v => Math.round(v) + ' %'} xLabel="Examen" ariaLabel="Evolución de notas" height={180} />}
        </div>
      </div>
      <div className="card mt"><h3>Lecciones completadas</h3>
        {prog.done === 0 ? <p className="small muted">Todavía ninguna. <a href={href('/academia')}>Empieza la ruta</a>.</p> :
          <div className="table-wrap"><table><thead><tr><th>Lección</th><th>Fecha</th><th className="r">Comprobación</th></tr></thead><tbody>
            {LESSONS.filter(l => s.academy.completed[l.id]).map(l => <tr key={l.id}><td><a href={href(`/academia/leccion/${l.id}`)}>{l.title}</a></td><td>{date(s.academy.completed[l.id])}</td><td className="r">{s.academy.quiz[l.id] ? `${s.academy.quiz[l.id].correct}/${s.academy.quiz[l.id].total}` : '—'}</td></tr>)}
          </tbody></table></div>}
      </div>
    </div>
  )
}

export function FavoritesPage() {
  usePageContext({ section: 'Mis favoritos' })
  const favs = useStore(s => s.favorites)
  const allNotes = useStore(s => s.notes)
  const notes = useMemo(() => allNotes.filter(n => n.favorite), [allNotes])
  const groups: [string, string, { id: string; label: string; to: string }[]][] = [
    ['Lecciones', 'cap', favs.filter(f => f.type === 'lesson').map(f => ({ id: f.id, label: getLesson(f.id)?.title ?? f.id, to: `/academia/leccion/${f.id}` }))],
    ['Glosario', 'list', favs.filter(f => f.type === 'glossary').map(f => ({ id: f.id, label: GLOSSARY.find(g => g.id === f.id)?.term ?? f.id, to: `/glosario?${f.id}` }))],
    ['Mercados', 'compass', favs.filter(f => f.type === 'market').map(f => ({ id: f.id, label: MARKETS.find(m => m.id === f.id)?.name ?? f.id, to: `/mercados?${f.id}` }))],
    ['Secciones', 'grid', favs.filter(f => f.type === 'route').map(f => ({ id: f.id, label: ALL_ITEMS.find(i => i.id === f.id)?.label ?? f.id, to: ALL_ITEMS.find(i => i.id === f.id)?.path ?? '/' }))],
    ['Apuntes', 'notebook', notes.map(n => ({ id: n.id, label: n.title, to: `/cuaderno?${n.id}` }))],
  ]
  const total = groups.reduce((a, g) => a + g[2].length, 0)
  return (
    <div>
      <PageHead eyebrow="Espacio personal" title="Mis favoritos">Lo que has marcado con la estrella en lecciones, glosario, mercados y cuaderno.</PageHead>
      {total === 0 ? <Empty icon="star" title="Aún no tienes favoritos">Pulsa el botón de estrella en cualquier lección, término o ficha de mercado.</Empty> : (
        <div className="grid g2">{groups.filter(g => g[2].length).map(([t, icon, items]) => (
          <div key={t} className="card"><h3>{t}</h3><div className="stack" style={{ gap: 2 }}>{items.map(i => (
            <div key={i.id} className="row" style={{ flexWrap: 'nowrap' }}>
              <a className="search-result" style={{ flex: 1 }} href={href(i.to)}><Icon name={icon} />{i.label}</a>
              {t !== 'Apuntes' && <button className="btn ghost sm icon-btn" aria-label="Quitar de favoritos" onClick={() => setState(s => ({ ...s, favorites: s.favorites.filter(f => f.id !== i.id) }))}><Icon name="x" /></button>}
            </div>
          ))}</div></div>
        ))}</div>
      )}
    </div>
  )
}
