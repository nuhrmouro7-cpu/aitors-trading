import { DailyTalk } from '../components/DailyTalk'
import { useMemo, useState } from 'react'
import { setState, useStore } from '../lib/store'
import { PageHead, Tabs, Empty, toast, NumField, confirmDialog } from '../components/ui'
import { Icon } from '../components/Icon'
import { lessonsOf } from '../data/academy'
import { dateTime, uid, pct } from '../lib/format'
import { href, navigate } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import { planViolations } from '../lib/journal'
import { weekDayOf } from '../lib/program'
import type { Checkin, Emotion } from '../lib/types'

type Tab = 'inicio' | 'chequeo' | 'checklist' | 'impulsos' | 'plan' | 'escenarios' | 'reflexion' | 'historial'
const TABS: { id: Tab; label: string }[] = [
  { id: 'inicio', label: 'Centro' }, { id: 'chequeo', label: 'Charla diaria' }, { id: 'checklist', label: 'Checklist antes de operar' },
  { id: 'impulsos', label: 'Registro de impulsos' }, { id: 'plan', label: 'Plan de disciplina' }, { id: 'escenarios', label: 'Situaciones difíciles' },
  { id: 'reflexion', label: 'Reflexión tras pérdidas' }, { id: 'historial', label: 'Diario emocional' },
]

export const EMOTIONS: Emotion[] = ['calma', 'confianza', 'ilusion', 'aburrimiento', 'ansiedad', 'miedo', 'frustracion', 'euforia', 'impaciencia', 'ganas de recuperar', 'cansancio']
const EMO_LABEL: Record<Emotion, string> = { calma: 'Calma', confianza: 'Confianza', ilusion: 'Ilusión', aburrimiento: 'Aburrimiento', ansiedad: 'Ansiedad', miedo: 'Miedo', frustracion: 'Frustración', euforia: 'Euforia', impaciencia: 'Impaciencia', 'ganas de recuperar': 'Ganas de recuperar', cansancio: 'Cansancio' }
export const emoLabel = (e: Emotion | '') => (e ? EMO_LABEL[e] : 'Sin indicar')

export function PsychologyPage({ tab = 'inicio' }: { tab?: string }) {
  const t = (TABS.some(x => x.id === tab) ? tab : 'inicio') as Tab
  usePageContext({ section: 'Psicología y disciplina', detail: TABS.find(x => x.id === t)?.label })
  return (
    <div>
      <PageHead eyebrow="Formación · Prioridad 1" title="Psicología y disciplina">Herramientas educativas para decidir mejor. No son evaluaciones clínicas: si el trading te genera malestar o una conducta que no controlas, para y busca apoyo profesional.</PageHead>
      <Tabs tabs={TABS} value={t} onChange={v => navigate(v === 'inicio' ? '/psicologia' : `/psicologia/${v}`)} />
      {t === 'inicio' && <Hub />}
      {t === 'chequeo' && <CheckinTool />}
      {t === 'checklist' && <ChecklistTool />}
      {t === 'impulsos' && <ImpulseTool />}
      {t === 'plan' && <PlanTool />}
      {t === 'escenarios' && <Scenarios />}
      {t === 'reflexion' && <Reflection />}
      {t === 'historial' && <History />}
    </div>
  )
}

function Hub() {
  const completed = useStore(s => s.academy.completed)
  const ls = lessonsOf('psicologia')
  const tools: [Tab, string, string][] = [
    ['chequeo', 'brain', 'Evalúa cómo llegas a la sesión y recibe una recomendación (operar, precaución o pausa).'],
    ['checklist', 'check', 'Comprueba tu plan antes de cada operación.'],
    ['impulsos', 'flame', 'Anota impulsos (FOMO, revancha, mover el stop…) y si los resististe.'],
    ['plan', 'shield', 'Tus reglas medibles y el detector de incumplimientos.'],
    ['escenarios', 'users', 'Practica decisiones en situaciones emocionalmente difíciles.'],
    ['reflexion', 'pen', 'Reflexión guiada tras una pérdida, guardada en tu cuaderno.'],
  ]
  return (
    <div className="grid g2">
      <div className="card">
        <div className="card-head"><h2>Lecciones</h2><a className="small" href={href('/academia/modulo/psicologia')}>Ver módulo</a></div>
        <div className="stack" style={{ gap: 4 }}>
          {ls.map(l => <a key={l.id} className="search-result" href={href(`/academia/leccion/${l.id}`)}><Icon name={completed[l.id] ? 'check' : 'book'} />{l.title}</a>)}
        </div>
      </div>
      <div className="grid g2" style={{ alignContent: 'start' }}>
        {tools.map(([id, icon, desc]) => (
          <a key={id} className="card" href={href(`/psicologia/${id}`)} style={{ color: 'inherit', textDecoration: 'none' }}>
            <Icon name={icon} /><h3 className="mt-s">{TABS.find(x => x.id === id)!.label}</h3><p className="small muted" style={{ margin: 0 }}>{desc}</p>
          </a>
        ))}
      </div>
    </div>
  )
}

export function adviceFor(c: Pick<Checkin, 'sleep' | 'stress' | 'mood' | 'energy' | 'focus' | 'emotions'>): { level: Checkin['advice']; reasons: string[] } {
  const reasons: string[] = []
  const red: Emotion[] = ['frustracion', 'ganas de recuperar', 'euforia']
  const amber: Emotion[] = ['ansiedad', 'miedo', 'impaciencia', 'cansancio', 'aburrimiento']
  for (const e of c.emotions) if (red.includes(e)) reasons.push(`Sientes ${EMO_LABEL[e].toLowerCase()}: es el estado típico de las decisiones impulsivas.`)
  if (c.stress >= 4) reasons.push('Estrés alto.')
  if (c.sleep <= 2) reasons.push('Has dormido poco.')
  if (c.focus <= 2) reasons.push('Concentración baja.')
  const pause = c.emotions.some(e => red.includes(e)) || (c.stress >= 4 && c.sleep <= 2)
  if (pause) return { level: 'pausa', reasons }
  const caution = c.emotions.some(e => amber.includes(e)) || c.stress >= 4 || c.sleep <= 2 || c.focus <= 2 || c.energy <= 2 || c.mood <= 2
  if (caution) {
    for (const e of c.emotions) if (amber.includes(e)) reasons.push(`${EMO_LABEL[e]}.`)
    if (c.energy <= 2) reasons.push('Energía baja.')
    if (c.mood <= 2) reasons.push('Ánimo bajo.')
    return { level: 'precaucion', reasons }
  }
  return { level: 'ok', reasons: ['Estado adecuado para una sesión de práctica según tus respuestas.'] }
}

function Slider({ label, value, onChange, low, high }: { label: string; value: number; onChange: (v: number) => void; low: string; high: string }) {
  return (
    <label className="field">{label}: <b style={{ color: 'var(--text)' }}>{value}/5</b>
      <input type="range" min={1} max={5} value={value} onChange={e => onChange(Number(e.target.value))} />
      <span className="row between xs muted"><span>{low}</span><span>{high}</span></span>
    </label>
  )
}

function CheckinTool() {
  const [mode, setMode] = useState<'charla' | 'barras'>('charla')
  const [talkKey, setTalkKey] = useState(0)
  const program = useStore(s => s.profile.program)
  const name = useStore(s => s.profile.name)
  const intro = program ? `Hola, ${name}. Recuerda tu meta: «${program.goal || 'aprender trading paso a paso'}». ${program.days.includes(weekDayOf(new Date())) ? 'Hoy te toca estudiar.' : 'Hoy es tu día de descanso, pero charlar un minuto siempre viene bien.'}` : undefined
  const [v, setV] = useState({ sleep: 3, stress: 2, mood: 3, energy: 3, focus: 3 })
  const [emotions, setEmotions] = useState<Emotion[]>([])
  const [note, setNote] = useState('')
  const [result, setResult] = useState<ReturnType<typeof adviceFor> | null>(null)
  const [lastId, setLastId] = useState<string | null>(null)
  const save = () => {
    const r = adviceFor({ ...v, emotions })
    setResult(r)
    const c: Checkin = { id: uid('c'), date: new Date().toISOString(), ...v, emotions, note, advice: r.level }
    setState(s => ({ ...s, psychology: { ...s.psychology, checkins: [c, ...s.psychology.checkins] } }))
  }
  const onTalkDone = (c: Checkin) => {
    const r = adviceFor(c)
    setResult(r)
    setLastId(c.id)
    setState(s => ({ ...s, psychology: { ...s.psychology, checkins: [{ ...c, advice: r.level }, ...s.psychology.checkins] } }))
  }
  return (
    <div className="grid g2">
      {mode === 'charla' ? (
        <div className="stack">
          <DailyTalk key={talkKey} onDone={onTalkDone} intro={intro} />
          <div className="row small">
            {result && <button className="btn ghost sm" onClick={() => { setResult(null); setTalkKey(k => k + 1) }}>Empezar otra charla</button>}
            {result && lastId && <button className="btn ghost sm" onClick={() => { const id = lastId; setState(s => ({ ...s, psychology: { ...s.psychology, checkins: s.psychology.checkins.filter(x => x.id !== id) } })); setLastId(null); setResult(null); setTalkKey(k => k + 1); toast('Charla borrada. Puedes repetirla.') }}><Icon name="replay" /> Borrar y repetir</button>}
            <button className="btn ghost sm" onClick={() => setMode('barras')}>Prefiero la versión rápida con barras</button>
          </div>
        </div>
      ) : (
      <div className="card stack">
        <button className="btn ghost sm" style={{ alignSelf: 'flex-start' }} onClick={() => setMode('charla')}>← Volver a la charla</button>
        <h2>¿Cómo llegas a esta sesión?</h2>
        <Slider label="Sueño" value={v.sleep} onChange={x => setV({ ...v, sleep: x })} low="Muy poco" high="Muy bien" />
        <Slider label="Estrés" value={v.stress} onChange={x => setV({ ...v, stress: x })} low="Nada" high="Mucho" />
        <Slider label="Ánimo" value={v.mood} onChange={x => setV({ ...v, mood: x })} low="Bajo" high="Alto" />
        <Slider label="Energía" value={v.energy} onChange={x => setV({ ...v, energy: x })} low="Baja" high="Alta" />
        <Slider label="Concentración" value={v.focus} onChange={x => setV({ ...v, focus: x })} low="Baja" high="Alta" />
        <div className="small muted">Emociones presentes ahora</div>
        <div className="row">{EMOTIONS.map(e => <button key={e} className="chip" aria-pressed={emotions.includes(e)} onClick={() => setEmotions(x => x.includes(e) ? x.filter(y => y !== e) : [...x, e])}>{EMO_LABEL[e]}</button>)}</div>
        <label className="field">Nota (opcional)<textarea rows={2} value={note} onChange={e => setNote(e.target.value)} /></label>
        <button className="btn primary" onClick={save}>Registrar chequeo</button>
      </div>
      )}
      <div className="card stack">
        <h2>Recomendación</h2>
        {!result ? <Empty icon="brain" title="Cuando termines la charla, aquí verás mi consejo para hoy">Se basa en reglas sencillas (sueño, estrés, emociones), no es un diagnóstico.</Empty> : (
          <>
            <div className={'callout ' + (result.level === 'ok' ? 'ok' : result.level === 'precaucion' ? 'warn' : 'danger')}>
              <p><b>{result.level === 'ok' ? 'Puedes practicar siguiendo tu plan.' : result.level === 'precaucion' ? 'Practica con precaución: reduce la sesión y sigue el checklist al pie de la letra.' : 'Te recomendamos no operar hoy. Haz una sesión solo de estudio o descansa.'}</b></p>
              <ul className="small" style={{ margin: 0 }}>{result.reasons.map(r => <li key={r}>{r}</li>)}</ul>
            </div>
            {result.level === 'pausa' && <p className="small">Operar para recuperar una pérdida o con euforia aumenta el riesgo de romper el plan. Parar también es una decisión de trader disciplinado. <a href={href('/psicologia/reflexion')}>Hacer una reflexión guiada →</a></p>}
            {result.level !== 'pausa' && <a className="btn" href={href('/psicologia/checklist')}><Icon name="check" /> Ir al checklist</a>}
          </>
        )}
        <p className="xs muted" style={{ margin: 0 }}>Reglas: pausa si aparece frustración, ganas de recuperar o euforia, o estrés alto con poco sueño; precaución si hay ansiedad, miedo, impaciencia, cansancio, aburrimiento o algún valor muy bajo.</p>
      </div>
    </div>
  )
}

function ChecklistTool() {
  const items = useStore(s => s.psychology.checklist)
  const runs = useStore(s => s.psychology.checklistRuns)
  const [ticks, setTicks] = useState<boolean[]>([])
  const [edit, setEdit] = useState(false)
  const [draft, setDraft] = useState('')
  const all = items.length > 0 && items.every((_, i) => ticks[i])
  return (
    <div className="grid g2">
      <div className="card stack">
        <div className="card-head"><h2>Antes de cada operación</h2><button className="btn ghost sm" onClick={() => setEdit(e => !e)}><Icon name="edit" /> {edit ? 'Terminar' : 'Editar'}</button></div>
        {items.map((it, i) => (
          <div key={i} className="row" style={{ flexWrap: 'nowrap' }}>
            <label className="checkline" style={{ flex: 1 }}><input type="checkbox" checked={!!ticks[i]} onChange={() => setTicks(t => { const n = [...t]; n[i] = !n[i]; return n })} />{it}</label>
            {edit && <button className="btn ghost sm icon-btn" aria-label="Quitar" onClick={() => setState(s => ({ ...s, psychology: { ...s.psychology, checklist: s.psychology.checklist.filter((_, j) => j !== i) } }))}><Icon name="trash" /></button>}
          </div>
        ))}
        {edit && <div className="row"><input value={draft} onChange={e => setDraft(e.target.value)} placeholder="Nueva comprobación" /><button className="btn" disabled={!draft.trim()} onClick={() => { setState(s => ({ ...s, psychology: { ...s.psychology, checklist: [...s.psychology.checklist, draft.trim()] } })); setDraft('') }}>Añadir</button></div>}
        <div className={'callout ' + (all ? 'ok' : 'warn')}><p>{all ? 'Todo comprobado. Puedes ejecutar la operación según tu plan.' : 'Si algún punto no se cumple, la operación no se hace. Sin excepciones.'}</p></div>
        <div className="row">
          <button className="btn primary" onClick={() => { setState(s => ({ ...s, psychology: { ...s.psychology, checklistRuns: [{ date: new Date().toISOString(), passed: all }, ...s.psychology.checklistRuns] } })); toast(all ? 'Checklist superado y registrado' : 'Registrado: operación descartada'); setTicks([]) }}>Registrar resultado</button>
          <button className="btn ghost" onClick={() => setTicks([])}>Reiniciar</button>
        </div>
      </div>
      <div className="card">
        <h2>Historial</h2>
        {runs.length === 0 ? <Empty icon="check" title="Sin registros" /> : (
          <>
            <p className="small muted">{runs.length} registros · {pct(runs.filter(r => r.passed).length / runs.length, 0)} superados. Descartar operaciones que no cumplen también es disciplina.</p>
            <div className="stack" style={{ gap: 4 }}>{runs.slice(0, 12).map((r, i) => <div key={i} className="row small"><span className={'badge ' + (r.passed ? 'green' : 'amber')}>{r.passed ? 'Superado' : 'Descartada'}</span>{dateTime(r.date)}</div>)}</div>
          </>
        )}
      </div>
    </div>
  )
}

const IMPULSES = ['Entrar por FOMO', 'Operar para recuperar (revancha)', 'Mover el stop en contra', 'Cerrar antes de tiempo por miedo', 'Aumentar el tamaño', 'Operar fuera de mi horario', 'Operar por aburrimiento', 'Saltarme el checklist']

function ImpulseTool() {
  const logs = useStore(s => s.psychology.impulses)
  const [type, setType] = useState(IMPULSES[0])
  const [resisted, setResisted] = useState(true)
  const [note, setNote] = useState('')
  const counts = useMemo(() => {
    const m = new Map<string, { n: number; r: number }>()
    for (const l of logs) { const c = m.get(l.type) ?? { n: 0, r: 0 }; c.n++; if (l.resisted) c.r++; m.set(l.type, c) }
    return [...m.entries()].sort((a, b) => b[1].n - a[1].n)
  }, [logs])
  return (
    <div className="grid g2">
      <div className="card stack">
        <h2>Registrar un impulso</h2>
        <label className="field">Tipo<select value={type} onChange={e => setType(e.target.value)}>{IMPULSES.map(i => <option key={i}>{i}</option>)}</select></label>
        <div className="row"><button className="chip" aria-pressed={resisted} onClick={() => setResisted(true)}>Lo resistí</button><button className="chip" aria-pressed={!resisted} onClick={() => setResisted(false)}>Actué por impulso</button></div>
        <label className="field">¿Qué lo provocó? (opcional)<textarea rows={2} value={note} onChange={e => setNote(e.target.value)} /></label>
        <button className="btn primary" onClick={() => { setState(s => ({ ...s, psychology: { ...s.psychology, impulses: [{ id: uid('i'), date: new Date().toISOString(), type, resisted, note }, ...s.psychology.impulses] } })); setNote(''); toast('Impulso registrado. Reconocerlo ya es un avance.') }}>Registrar</button>
      </div>
      <div className="card">
        <h2>Patrones</h2>
        {logs.length === 0 ? <Empty icon="flame" title="Sin registros">Registra los impulsos cuando aparezcan, también los que resistes.</Empty> : (
          <>
            {logs.length < 10 && <p className="xs muted">Con menos de 10 registros los patrones son solo orientativos.</p>}
            <div className="table-wrap"><table><thead><tr><th>Impulso</th><th className="r">Veces</th><th className="r">Resistidos</th></tr></thead>
              <tbody>{counts.map(([k, c]) => <tr key={k}><td>{k}</td><td className="r">{c.n}</td><td className="r">{c.r}</td></tr>)}</tbody></table></div>
          </>
        )}
      </div>
    </div>
  )
}

function PlanTool() {
  const plan = useStore(s => s.psychology.plan)
  const journal = useStore(s => s.journal)
  const [rule, setRule] = useState('')
  const violations = useMemo(() => planViolations(journal, plan), [journal, plan])
  const upd = (p: Partial<typeof plan>) => setState(s => ({ ...s, psychology: { ...s.psychology, plan: { ...s.psychology.plan, ...p, updatedAt: new Date().toISOString() } } }))
  return (
    <div className="grid g2">
      <div className="card stack">
        <h2>Mi plan de disciplina</h2>
        <div className="grid g2">
          <NumField label="Riesgo máximo por operación" suffix="%" value={plan.riskPerTradePct} onChange={v => upd({ riskPerTradePct: v })} min={0.1} max={5} hint="Recomendado: 0,5–1 % mientras aprendes" />
          <NumField label="Máx. operaciones al día" value={plan.maxTradesPerDay} onChange={v => upd({ maxTradesPerDay: Math.round(v) })} min={1} max={50} />
          <NumField label="Parar tras pérdidas seguidas" value={plan.stopAfterLosses} onChange={v => upd({ stopAfterLosses: Math.round(v) })} min={1} max={20} />
          <NumField label="Pérdida máxima diaria" suffix="R" value={plan.maxLossPerDayR} onChange={v => upd({ maxLossPerDayR: v })} min={0.5} max={20} />
        </div>
        {plan.riskPerTradePct > 2 && <div className="callout warn small"><p>Un riesgo superior al 2 % por operación hace que las rachas normales produzcan caídas grandes. Revisa la lección de riesgo por operación.</p></div>}
        <label className="field">Horario / sesiones en las que practico<input value={plan.sessions} onChange={e => upd({ sessions: e.target.value })} placeholder="Ej.: martes y jueves 19:00–20:30" /></label>
        <div className="small muted">Reglas propias (medibles)</div>
        {plan.rules.map((r, i) => <div key={i} className="row" style={{ flexWrap: 'nowrap' }}><div className="checkline" style={{ flex: 1, cursor: 'default' }}>{r}</div><button className="btn ghost sm icon-btn" aria-label="Quitar regla" onClick={() => upd({ rules: plan.rules.filter((_, j) => j !== i) })}><Icon name="trash" /></button></div>)}
        <div className="row"><input value={rule} onChange={e => setRule(e.target.value)} placeholder="Ej.: no opero 15 min antes/después de noticias de alto impacto" /><button className="btn" disabled={!rule.trim()} onClick={() => { upd({ rules: [...plan.rules, rule.trim()] }); setRule('') }}>Añadir</button></div>
        <p className="xs muted" style={{ margin: 0 }}>Los cambios se guardan automáticamente.</p>
      </div>
      <div className="card">
        <h2>Detector de incumplimientos</h2>
        <p className="small muted">Compara tu diario con el plan: operaciones por día, pérdida diaria en R, seguir operando tras la racha límite y operaciones marcadas fuera del plan.</p>
        {journal.length === 0 ? <Empty icon="journal" title="Sin operaciones en el diario" action={<a className="btn sm" href={href('/diario')}>Ir al diario</a>} /> :
          violations.length === 0 ? <div className="callout ok"><p>Sin incumplimientos detectados en {journal.length} operaciones registradas.</p></div> : (
            <div className="stack" style={{ gap: 6 }}>{violations.slice(0, 20).map((v, i) => <div key={i} className="callout warn small"><p><b>{v.date} · {v.rule}.</b> {v.detail}</p></div>)}</div>
          )}
      </div>
    </div>
  )
}

const SCENARIOS = [
  { id: 's1', title: 'Tres pérdidas seguidas', text: 'Llevas tres pérdidas seguidas hoy (−3 R). Tu plan dice parar tras 2. Ves un movimiento que parece "clarísimo".', options: [
    { t: 'Entro con el doble de tamaño para recuperar.', ok: false, f: 'Es revenge trading: más tamaño en el peor estado emocional. Además ya has roto el cortacircuitos.' },
    { t: 'Entro con el tamaño normal, solo una más.', ok: false, f: 'Sigue rompiendo el plan. "Solo una más" es la frase que precede a muchos días desastrosos.' },
    { t: 'Cierro la plataforma, registro la sesión y anoto la idea para revisarla mañana.', ok: true, f: 'Correcto. El plan decide por ti. Si la idea era buena, aparecerán otras; tu capital y tu disciplina, no.' },
  ] },
  { id: 's2', title: 'La vela que se escapa', text: 'Un activo acaba de subir un 4 % en 10 minutos. No estaba en tu lista y no tienes un nivel de invalidación claro.', options: [
    { t: 'Compro ya antes de que suba más.', ok: false, f: 'FOMO: entrada tardía sin stop lógico. El riesgo real es desconocido.' },
    { t: 'No hago nada; si quiero, lo añado a mi lista para estudiarlo.', ok: true, f: 'Correcto. Sin plan no hay operación. Estudiarlo después convierte el impulso en aprendizaje.' },
    { t: 'Vendo en corto porque "ha subido demasiado".', ok: false, f: 'Es otra decisión impulsiva, solo que en sentido contrario.' },
  ] },
  { id: 's3', title: 'El stop se acerca', text: 'Tu operación va en contra y el precio está a punto de tocar el stop. Sientes que "va a darse la vuelta".', options: [
    { t: 'Alejo el stop para darle espacio.', ok: false, f: 'Aversión a las pérdidas: aumentas el riesgo después de entrar. Así se convierten pérdidas de −1 R en −3 R.' },
    { t: 'Dejo el stop donde está.', ok: true, f: 'Correcto. El stop marca dónde tu idea deja de ser válida; se decidió en frío.' },
    { t: 'Quito el stop y decido sobre la marcha.', ok: false, f: 'Quitar el stop elimina el control del riesgo por completo.' },
  ] },
  { id: 's4', title: 'Racha ganadora', text: 'Llevas 6 operaciones ganadoras seguidas y te sientes imparable.', options: [
    { t: 'Subo el riesgo al 5 % para aprovechar la racha.', ok: false, f: 'Exceso de confianza. 6 operaciones no validan nada y una racha normal de pérdidas con un 5 % hace mucho daño.' },
    { t: 'Mantengo el riesgo del plan y reviso si las ganancias venían de seguir el proceso.', ok: true, f: 'Correcto. El tamaño lo decide el plan, no el estado de ánimo.' },
    { t: 'Opero más veces hoy porque estoy en racha.', ok: false, f: 'La racha no cambia la probabilidad de la siguiente operación. Es sobreoperar.' },
  ] },
  { id: 's5', title: 'Un amigo gana mucho', text: 'Un conocido enseña capturas de un 300 % en un mes con una criptomoneda y te ofrece "su grupo de señales" por 99 € al mes.', options: [
    { t: 'Me apunto, las capturas lo demuestran.', ok: false, f: 'Sesgo de supervivencia y posible fraude: las capturas no muestran las pérdidas ni el historial completo.' },
    { t: 'Pido un historial verificable completo y compruebo si la entidad está autorizada; mientras tanto, no pago.', ok: true, f: 'Correcto. Sin historial verificable, autorización ni gestión del riesgo, no hay nada que evaluar.' },
    { t: 'Copio sus operaciones con dinero real para probar.', ok: false, f: 'Copiar sin evaluar, con dinero real y sin conocer el riesgo, es apostar.' },
  ] },
  { id: 's6', title: 'Aburrimiento', text: 'Llevas una hora delante del gráfico y no aparece ninguna configuración de tu plan.', options: [
    { t: 'Bajo a 1 minuto para encontrar algo.', ok: false, f: 'Buscar operaciones por aburrimiento lleva al overtrading y a más costes.' },
    { t: 'Cierro y dedico el tiempo a estudiar o a revisar el diario.', ok: true, f: 'Correcto. No operar también es una posición. El tiempo sin operaciones es productivo si lo usas para aprender.' },
    { t: 'Abro una operación pequeña para "estar dentro".', ok: false, f: 'Una operación sin motivo del plan sigue siendo una operación fuera del plan, aunque sea pequeña.' },
  ] },
]

function Scenarios() {
  const chosen = useStore(s => s.psychology.scenarios)
  return (
    <div className="stack">
      <p className="small muted">Elige qué harías. Después verás la explicación. Tus respuestas se guardan para que puedas comparar más adelante.</p>
      {SCENARIOS.map(sc => {
        const pick = chosen[sc.id]
        const idx = pick !== undefined ? Number(pick) : -1
        return (
          <div key={sc.id} className="card stack">
            <div className="card-head"><h3>{sc.title}</h3>{idx >= 0 && <button className="btn ghost sm" onClick={() => setState(s => { const c = { ...s.psychology.scenarios }; delete c[sc.id]; return { ...s, psychology: { ...s.psychology, scenarios: c } } })}>Repetir</button>}</div>
            <p style={{ margin: 0 }}>{sc.text}</p>
            {sc.options.map((o, i) => (
              <button key={i} disabled={idx >= 0} className={'option' + (idx >= 0 ? (o.ok ? ' right' : i === idx ? ' wrong' : '') : '')} onClick={() => setState(s => ({ ...s, psychology: { ...s.psychology, scenarios: { ...s.psychology.scenarios, [sc.id]: String(i) } } }))}>{o.t}</button>
            ))}
            {idx >= 0 && <div className={'callout small ' + (sc.options[idx].ok ? 'ok' : 'warn')}><p>{sc.options[idx].f}{!sc.options[idx].ok && <> <b>Mejor opción:</b> {sc.options.find(o => o.ok)!.t}</>}</p></div>}
          </div>
        )
      })}
    </div>
  )
}

const REFLECTION_QS = [
  '¿Qué ocurrió? Describe los hechos sin juzgarte.',
  '¿La operación cumplía mi plan? (entrada, stop, tamaño, horario)',
  '¿Fue un error de ejecución o una pérdida normal dentro de una estrategia probabilística?',
  '¿Qué sentía antes, durante y después?',
  '¿Qué haré diferente la próxima vez? (una regla concreta y medible)',
  '¿Necesito parar hoy?',
]

function Reflection() {
  const [ans, setAns] = useState<string[]>(REFLECTION_QS.map(() => ''))
  const save = () => {
    const now = new Date().toISOString()
    const body = REFLECTION_QS.map((q, i) => `**${q}**\n${ans[i] || '—'}`).join('\n\n')
    setState(s => ({ ...s, notes: [{ id: uid('n'), title: `Reflexión tras pérdida · ${new Date().toLocaleDateString('es-ES')}`, body, folder: 'Psicología', tags: ['reflexión', 'pérdida'], favorite: false, links: [], images: [], createdAt: now, updatedAt: now }, ...s.notes] }))
    setAns(REFLECTION_QS.map(() => ''))
    toast('Reflexión guardada en el cuaderno (carpeta Psicología)')
  }
  return (
    <div className="card stack" style={{ maxWidth: 820 }}>
      <h2>Reflexión guiada tras una pérdida</h2>
      <p className="small muted">Perder forma parte del trading. Lo importante es distinguir si fue una pérdida normal o un error de proceso, y convertir el aprendizaje en una regla.</p>
      {REFLECTION_QS.map((q, i) => <label key={i} className="field">{i + 1}. {q}<textarea rows={2} value={ans[i]} onChange={e => setAns(a => a.map((x, j) => j === i ? e.target.value : x))} /></label>)}
      <button className="btn primary" disabled={ans.every(a => !a.trim())} onClick={save}>Guardar en mi cuaderno</button>
    </div>
  )
}

function History() {
  const checkins = useStore(s => s.psychology.checkins)
  return (
    <div className="card">
      <h2>Diario emocional</h2>
      {checkins.length === 0 ? <Empty icon="brain" title="Sin chequeos" action={<a className="btn sm" href={href('/psicologia/chequeo')}>Hacer el primero</a>} /> : (
        <div className="table-wrap"><table>
          <thead><tr><th>Fecha</th><th className="r">Sueño</th><th className="r">Estrés</th><th className="r">Ánimo</th><th className="r">Energía</th><th className="r">Foco</th><th>Emociones</th><th>Recomendación</th><th></th></tr></thead>
          <tbody>{checkins.map(c => (
            <tr key={c.id}>
              <td>{dateTime(c.date)}</td><td className="r">{c.sleep}</td><td className="r">{c.stress}</td><td className="r">{c.mood}</td><td className="r">{c.energy}</td><td className="r">{c.focus}</td>
              <td className="small">{c.emotions.map(e => EMO_LABEL[e]).join(', ') || '—'}{c.note && <div className="xs muted">{c.note}</div>}</td>
              <td><span className={'badge ' + (c.advice === 'ok' ? 'green' : c.advice === 'precaucion' ? 'amber' : 'red')}>{c.advice === 'ok' ? 'Operar' : c.advice === 'precaucion' ? 'Precaución' : 'Pausa'}</span></td>
              <td><button className="btn ghost sm icon-btn" aria-label="Eliminar chequeo" onClick={async () => { if (await confirmDialog({ title: 'Eliminar chequeo', body: '¿Eliminar este registro?', confirm: 'Eliminar', danger: true })) setState(s => ({ ...s, psychology: { ...s.psychology, checkins: s.psychology.checkins.filter(x => x.id !== c.id) } })) }}><Icon name="trash" /></button></td>
            </tr>
          ))}</tbody>
        </table></div>
      )}
    </div>
  )
}
