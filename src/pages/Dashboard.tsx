import { DailyTalkReminder } from './Academy'
import { ProgramCard } from './Program'
import { useMemo, useState } from 'react'
import { useStore, setState } from '../lib/store'
import { accountMetrics, academicProgress, disciplineSummary, weekKey } from '../lib/selectors'
import { nextLesson, getLesson, MODULES } from '../data/academy'
import { ALL_KPIS, ALL_WIDGETS } from '../lib/defaults'
import { eur, eurSigned, pct, pctSigned, dayKey } from '../lib/format'
import { Icon } from '../components/Icon'
import { Empty, Progress, Modal, toast } from '../components/ui'
import { LineChart } from '../components/Chart'
import { href } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import type { KpiId, WidgetId } from '../lib/types'
import { GLOSSARY } from '../data/glossary'
import { MARKETS } from '../data/markets'
import { ALL_ITEMS } from '../data/nav'

function greeting() {
  const h = new Date().getHours()
  return h < 6 ? 'Buenas noches' : h < 14 ? 'Buenos días' : h < 21 ? 'Buenas tardes' : 'Buenas noches'
}

export function Dashboard() {
  usePageContext({ section: 'Dashboard' })
  const s = useStore(x => x)
  const acc = useMemo(() => accountMetrics(s), [s])
  const prog = useMemo(() => academicProgress(s), [s])
  const disc = useMemo(() => disciplineSummary(s), [s])
  const next = nextLesson(s.academy.completed)
  const [editing, setEditing] = useState(false)

  const kpiValue: Record<KpiId, { value: string; sub: string; tone?: string }> = {
    capital: { value: eur(acc.available, 0), sub: 'Capital virtual disponible' },
    initial: { value: eur(acc.initial, 0), sub: 'Configurable en Ajustes' },
    balance: { value: eur(acc.balance, 2), sub: 'Capital inicial + resultado realizado' },
    equity: { value: eur(acc.equity, 2), sub: 'Balance + resultado no realizado' },
    pnl: { value: eurSigned(acc.pnl, 2), sub: 'Resultado acumulado', tone: acc.pnl > 0 ? 'pos' : acc.pnl < 0 ? 'neg' : '' },
    return: { value: pctSigned(acc.ret, 2), sub: 'Sobre el capital inicial', tone: acc.ret > 0 ? 'pos' : acc.ret < 0 ? 'neg' : '' },
    open: { value: String(acc.open), sub: 'Posiciones abiertas' },
    closed: { value: String(acc.closed), sub: 'Operaciones cerradas' },
    progress: { value: pct(prog.ratio, 0), sub: `${prog.done} de ${prog.total} lecciones disponibles` },
    lessons: { value: String(prog.done), sub: 'Lecciones completadas' },
    exams: { value: String(s.exams.length), sub: 'Exámenes realizados' },
    strategies: { value: '0', sub: 'Constructor de estrategias: fase 5' },
    research: { value: '0', sub: 'Laboratorio: fase 5' },
  }

  const widgets: Record<WidgetId, () => React.ReactNode> = {
    kpis: () => (
      <div className="grid g4">
        {s.settings.kpis.map(k => {
          const v = kpiValue[k]
          return (
            <div className="card kpi" key={k}>
              <div className="label">{ALL_KPIS.find(x => x.id === k)?.label}</div>
              <div className={'value ' + (v.tone ?? '')}>{v.value}</div>
              <div className="sub">{v.sub}</div>
            </div>
          )
        })}
      </div>
    ),
    'next-lesson': () => (
      <div>
      <ProgramCard />
      <DailyTalkReminder />
      <div className="card" style={{ background: 'linear-gradient(120deg, var(--card-2), var(--card))' }}>
        {next ? (
          <div className="row between">
            <div style={{ minWidth: 0, flex: 1 }}>
              <div className="eyebrow">Tu próxima lección</div>
              <h2 style={{ margin: 0 }}>{next.title}</h2>
              <p className="muted small" style={{ margin: '4px 0 0' }}>{MODULES.find(m => m.id === next.module)?.title} · {next.minutes} min · {next.objective}</p>
            </div>
            <a className="btn primary" href={href(`/academia/leccion/${s.academy.lastLesson && !s.academy.completed[s.academy.lastLesson] ? s.academy.lastLesson : next.id}`)}><Icon name="play" /> Continuar aprendiendo</a>
          </div>
        ) : (
          <Empty icon="check" title="Has completado todas las lecciones disponibles">Los nuevos módulos aparecerán aquí en cuanto estén publicados. Mientras, repasa con las tarjetas de memoria.</Empty>
        )}
        {s.profile.program && !s.profile.onboarding && (
          <div className="callout mt small">
            <p><b>Opcional: evaluación inicial (5 min).</b> Unas preguntas rápidas para ver qué sabes ya. <a href={href('/evaluacion-inicial')}>Hacer la evaluación →</a></p>
          </div>
        )}
      </div>
      </div>
    ),
    equity: () => (
      <div className="card">
        <div className="card-head"><h3>Evolución del capital virtual</h3><span className="badge">Cuenta de práctica</span></div>
        {acc.closed === 0 ? (
          <Empty icon="chart" title="Aún no hay operaciones">La curva se dibujará con cada operación cerrada en el simulador o en Market Replay (fase 6). No se muestran datos inventados.</Empty>
        ) : <LineChart series={[{ name: 'Capital', values: acc.curve }]} baseline={acc.initial} format={v => eur(v, 0)} xLabel="Operación" ariaLabel="Curva de capital virtual" />}
      </div>
    ),
    academic: () => (
      <div className="card">
        <div className="card-head"><h3>Progreso académico</h3><a className="small" href={href('/progreso')}>Ver detalle</a></div>
        <div className="stack">
          {prog.byModule.map(m => (
            <div key={m.id}>
              <div className="row between small"><span>{m.title}</span><span className="muted num">{m.done}/{m.total}</span></div>
              <Progress value={m.total ? m.done / m.total : 0} label={m.title} />
            </div>
          ))}
        </div>
      </div>
    ),
    discipline: () => (
      <div className="card">
        <div className="card-head"><h3>Disciplina · últimos 7 días</h3><a className="small" href={href('/psicologia')}>Psicología</a></div>
        <div className="grid g2 small">
          <div><div className="muted">Chequeos emocionales</div><b className="num">{disc.checkins}</b>{disc.pauses ? <span className="warn"> · {disc.pauses} con pausa recomendada</span> : null}</div>
          <div><div className="muted">Impulsos registrados</div><b className="num">{disc.impulses}</b>{disc.impulses ? <span className="muted"> · {disc.resisted} resistidos</span> : null}</div>
          <div><div className="muted">Operaciones en el diario</div><b className="num">{disc.trades}</b>{disc.trades ? <span className="muted"> · {disc.inPlan} dentro del plan</span> : null}</div>
          <div><div className="muted">Checklists completados</div><b className="num">{disc.checklistRuns}</b></div>
        </div>
        {disc.checkins + disc.impulses + disc.trades === 0 && <p className="xs muted mt-s" style={{ marginBottom: 0 }}>Sin registros esta semana. Empieza con un <a href={href('/psicologia/chequeo')}>chequeo emocional</a>.</p>}
      </div>
    ),
    goals: () => <GoalsWidget />,
    quick: () => (
      <div className="card">
        <div className="card-head"><h3>Accesos rápidos</h3></div>
        <div className="grid g2">
          {[
            ['/riesgos', 'shield', 'Calculadora de riesgo'],
            ['/ia', 'ai', 'Aitors AI'],
            ['/examenes', 'check', 'Hacer un examen'],
            ['/diario', 'journal', 'Registrar operación'],
            ['/market-replay', 'replay', 'Market Replay (fase 6)'],
            ['/quant-lab', 'flask', 'Quant Lab (fase 5)'],
          ].map(([p, i, l]) => <a key={p} className="btn" href={href(p)} style={{ justifyContent: 'flex-start' }}><Icon name={i} />{l}</a>)}
        </div>
      </div>
    ),
    trades: () => (
      <div className="card">
        <div className="card-head"><h3>Últimas operaciones</h3></div>
        <Empty icon="play" title="Sin operaciones">El simulador de paper trading llega en la fase 6. Mientras tanto puedes registrar tus prácticas en el <a href={href('/diario')}>diario</a>.</Empty>
      </div>
    ),
    favorites: () => {
      const items = s.favorites.slice(-6).reverse()
      return (
        <div className="card">
          <div className="card-head"><h3>Mis favoritos</h3><a className="small" href={href('/favoritos')}>Ver todos</a></div>
          {items.length === 0 ? <Empty icon="star" title="Sin favoritos">Marca lecciones, términos o mercados con la estrella.</Empty> : (
            <div className="stack" style={{ gap: 4 }}>
              {items.map(f => {
                const label = f.type === 'lesson' ? getLesson(f.id)?.title : f.type === 'glossary' ? GLOSSARY.find(g => g.id === f.id)?.term : f.type === 'market' ? MARKETS.find(m => m.id === f.id)?.name : ALL_ITEMS.find(i => i.id === f.id)?.label
                const to = f.type === 'lesson' ? `/academia/leccion/${f.id}` : f.type === 'glossary' ? `/glosario?${f.id}` : f.type === 'market' ? `/mercados?${f.id}` : ALL_ITEMS.find(i => i.id === f.id)?.path ?? '/'
                return <a key={f.type + f.id} className="search-result" href={href(to)}><Icon name="star" />{label ?? f.id}</a>
              })}
            </div>
          )}
        </div>
      )
    },
    markets: () => (
      <div className="card">
        <div className="card-head"><h3>Resumen de mercados</h3><span className="badge amber">Sin datos todavía</span></div>
        <p className="small muted">Aún no hay fuente de precios conectada, así que no se muestran cotizaciones. En la fase 5 se añadirán históricos gratuitos (con fuente, fecha y retraso indicados) e importación de CSV.</p>
        <a className="btn sm" href={href('/mercados')}><Icon name="compass" /> Explorar fichas de mercados</a>
      </div>
    ),
    events: () => (
      <div className="card">
        <div className="card-head"><h3>Próximos eventos y noticias</h3><span className="badge amber">Pendiente</span></div>
        <p className="small muted">El calendario económico y las noticias se activarán cuando haya una fuente gratuita con licencia compatible. No se inventan eventos ni titulares.</p>
      </div>
    ),
    research: () => (
      <div className="card">
        <div className="card-head"><h3>Últimas investigaciones</h3></div>
        <Empty icon="flask" title="Sin investigaciones">El Quant Lab y el Laboratorio de experimentos llegan en la fase 5.</Empty>
      </div>
    ),
  }

  const visible = s.settings.widgets.filter(w => w.visible)
  const full: WidgetId[] = ['kpis', 'next-lesson']

  return (
    <div>
      <div className="page-head">
        <div>
          <div className="eyebrow">{greeting()} · {new Date().toLocaleDateString('es-ES', { weekday: 'long', day: 'numeric', month: 'long' })}</div>
          <h1>Bienvenido, {s.profile.name}</h1>
          <p>Tu centro personal de formación, investigación y trading.</p>
        </div>
        <button className="btn" onClick={() => setEditing(true)}><Icon name="edit" /> Personalizar</button>
      </div>
      <div className="stack" style={{ gap: 16 }}>
        {visible.filter(w => full.includes(w.id)).map(w => <section key={w.id} aria-label={ALL_WIDGETS.find(x => x.id === w.id)?.label}>{widgets[w.id]()}</section>)}
        <div className="grid g2">
          {visible.filter(w => !full.includes(w.id)).map(w => <section key={w.id} aria-label={ALL_WIDGETS.find(x => x.id === w.id)?.label}>{widgets[w.id]()}</section>)}
        </div>
      </div>
      {editing && <CustomizeModal onClose={() => setEditing(false)} />}
    </div>
  )
}

function GoalsWidget() {
  const goals = useStore(s => s.goals)
  const today = dayKey(), week = weekKey()
  const toggle = (id: string, key: string) => setState(s => ({ ...s, goals: s.goals.map(g => g.id !== id ? g : { ...g, doneOn: g.doneOn.includes(key) ? g.doneOn.filter(k => k !== key) : [...g.doneOn, key] }) }))
  const daily = goals.filter(g => g.period === 'diario'), weekly = goals.filter(g => g.period === 'semanal')
  const done = daily.filter(g => g.doneOn.includes(today)).length + weekly.filter(g => g.doneOn.includes(week)).length
  return (
    <div className="card">
      <div className="card-head"><h3>Objetivos de hoy y de la semana</h3><a className="small" href={href('/objetivos')}>Gestionar</a></div>
      {goals.length === 0 ? <Empty icon="target" title="Sin objetivos" action={<a className="btn sm" href={href('/objetivos')}>Crear objetivos</a>}>Define objetivos de estudio y de proceso, no de dinero.</Empty> : (
        <div className="stack" style={{ gap: 6 }}>
          <Progress value={goals.length ? done / goals.length : 0} label="Objetivos completados" />
          {[...daily, ...weekly].map(g => {
            const key = g.period === 'diario' ? today : week
            return (
              <label key={g.id} className="checkline">
                <input type="checkbox" checked={g.doneOn.includes(key)} onChange={() => toggle(g.id, key)} />
                <span style={{ flex: 1 }}>{g.title}</span><span className="badge">{g.period}</span>
              </label>
            )
          })}
        </div>
      )}
    </div>
  )
}

function CustomizeModal({ onClose }: { onClose: () => void }) {
  const settings = useStore(s => s.settings)
  const move = (i: number, d: number) => setState(s => {
    const w = [...s.settings.widgets]; const j = i + d
    if (j < 0 || j >= w.length) return s
    ;[w[i], w[j]] = [w[j], w[i]]
    return { ...s, settings: { ...s.settings, widgets: w } }
  })
  return (
    <Modal title="Personalizar el dashboard" onClose={onClose} wide>
      <div className="grid g2">
        <div>
          <h3>Bloques</h3>
          <p className="small muted">Muestra, oculta y reordena. Las tarjetas y la próxima lección ocupan todo el ancho.</p>
          <div className="stack" style={{ gap: 6 }}>
            {settings.widgets.map((w, i) => (
              <div key={w.id} className="checkline" style={{ alignItems: 'center' }}>
                <input type="checkbox" checked={w.visible} aria-label={'Mostrar ' + ALL_WIDGETS.find(x => x.id === w.id)?.label}
                  onChange={() => setState(s => ({ ...s, settings: { ...s.settings, widgets: s.settings.widgets.map(x => x.id === w.id ? { ...x, visible: !x.visible } : x) } }))} />
                <span style={{ flex: 1 }}>{ALL_WIDGETS.find(x => x.id === w.id)?.label}</span>
                <button className="btn ghost sm icon-btn" aria-label="Subir" disabled={i === 0} onClick={() => move(i, -1)}><Icon name="up" /></button>
                <button className="btn ghost sm icon-btn" aria-label="Bajar" disabled={i === settings.widgets.length - 1} onClick={() => move(i, 1)}><Icon name="down" /></button>
              </div>
            ))}
          </div>
        </div>
        <div>
          <h3>Estadísticas favoritas</h3>
          <p className="small muted">Elige hasta 8 tarjetas de resumen.</p>
          <div className="stack" style={{ gap: 6 }}>
            {ALL_KPIS.map(k => {
              const on = settings.kpis.includes(k.id)
              return (
                <label key={k.id} className="checkline">
                  <input type="checkbox" checked={on} onChange={() => {
                    if (!on && settings.kpis.length >= 8) { toast('Máximo 8 tarjetas', 'error'); return }
                    setState(s => ({ ...s, settings: { ...s.settings, kpis: on ? s.settings.kpis.filter(x => x !== k.id) : [...s.settings.kpis, k.id] } }))
                  }} />
                  {k.label}
                </label>
              )
            })}
          </div>
        </div>
      </div>
      <div className="row mt" style={{ justifyContent: 'flex-end' }}>
        <button className="btn primary" onClick={onClose}>Listo</button>
      </div>
    </Modal>
  )
}

