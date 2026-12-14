import { useMemo, useState } from 'react'
import { TIMEFRAMES, STYLES } from '../data/styles'
import { LEVEL_LABEL } from '../data/markets'
import { PageHead, Rating } from '../components/ui'
import { usePageContext } from '../lib/pageContext'
import { href } from '../lib/router'

export function TimeframesPage() {
  usePageContext({ section: 'Temporalidades' })
  const [sel, setSel] = useState('1d')
  const tf = TIMEFRAMES.find(t => t.id === sel)!
  return (
    <div>
      <PageHead eyebrow="Formación" title="Temporalidades">Cada vela resume un periodo. La misma tendencia puede ser alcista en diario y bajista en 15 minutos: la temporalidad define la pregunta que te haces.</PageHead>
      <div className="row mb">{TIMEFRAMES.map(t => <button key={t.id} className="chip" aria-pressed={sel === t.id} onClick={() => setSel(t.id)}>{t.label}</button>)}</div>
      <div className="grid g2">
        <div className="card stack">
          <h2>{tf.label}</h2>
          <div className="small"><b>Vela:</b> {tf.candle}</div>
          <div className="small"><b>Usada sobre todo en:</b> {tf.usedBy}</div>
          <div className="small"><b>Dedicación de pantalla:</b> {tf.screen}</div>
          <div className="small row"><b>Ruido relativo:</b> <Rating value={tf.noise} label="Ruido" /> <span className="muted">{LEVEL_LABEL[tf.noise]}</span></div>
          <p className="small muted" style={{ margin: 0 }}>{tf.note}</p>
        </div>
        <div className="card stack">
          <h2>Análisis multitemporal</h2>
          <p className="small">Método habitual: una temporalidad <b>alta</b> para el contexto (tendencia, niveles), una <b>media</b> para la idea y una <b>baja</b> solo para afinar la entrada. Proporción típica entre ellas: de 4 a 6 veces.</p>
          <div className="small"><b>Ejemplo swing:</b> semanal (contexto) → diario (idea) → 4 h (entrada).</div>
          <div className="small"><b>Ejemplo intradía:</b> 1 h (contexto) → 15 min (idea) → 5 min (entrada).</div>
          <div className="callout warn small"><p>Bajar de temporalidad no da más oportunidades "buenas": aumenta el ruido, el número de decisiones y el peso de los costes.</p></div>
          <p className="xs muted" style={{ margin: 0 }}>Los gráficos de un mismo activo en varias temporalidades y los ejercicios prácticos llegarán con los datos históricos (fase 5).</p>
        </div>
      </div>
      <div className="table-wrap mt">
        <table>
          <thead><tr><th>Temporalidad</th><th>Uso</th><th>Ruido</th><th>Pantalla</th></tr></thead>
          <tbody>{TIMEFRAMES.map(t => <tr key={t.id} onClick={() => setSel(t.id)} style={{ cursor: 'pointer' }}><td><b>{t.label}</b></td><td>{t.usedBy}</td><td><Rating value={t.noise} label="Ruido" /></td><td>{t.screen}</td></tr>)}</tbody>
        </table>
      </div>
    </div>
  )
}

export function StylesPage() {
  usePageContext({ section: 'Estilos de trading' })
  const [hours, setHours] = useState(5)
  const [cmp, setCmp] = useState<string[]>(['swing', 'day'])
  const fits = useMemo(() => STYLES.filter(s => s.hoursPerWeek <= hours).map(s => s.id), [hours])
  const chosen = STYLES.filter(s => cmp.includes(s.id))
  const rows: [string, (s: typeof STYLES[number]) => React.ReactNode][] = [
    ['Horizonte', s => s.horizon], ['Temporalidades', s => s.timeframes],
    ['Dificultad', s => <Rating value={s.difficulty} label="Dificultad" />], ['Tiempo de dedicación', s => <Rating value={s.time} label="Tiempo" />],
    ['Frecuencia operativa', s => <Rating value={s.frequency} label="Frecuencia" />], ['Peso de los costes', s => <Rating value={s.costs} label="Costes" />],
    ['Exigencia psicológica', s => <Rating value={s.psych} label="Exigencia psicológica" />], ['Horas/semana orientativas', s => `≥ ${s.hoursPerWeek} h`],
    ['Ventajas', s => <ul className="small" style={{ margin: 0 }}>{s.pros.map(p => <li key={p}>{p}</li>)}</ul>],
    ['Inconvenientes', s => <ul className="small" style={{ margin: 0 }}>{s.cons.map(p => <li key={p}>{p}</li>)}</ul>],
    ['Condiciones de mercado', s => s.conditions], ['Requisitos técnicos', s => s.tech],
  ]
  return (
    <div>
      <PageHead eyebrow="Formación" title="Estilos de trading">Compara estilos según tu tiempo y tu perfil. Operar con más frecuencia no produce mejores resultados por sí mismo.</PageHead>
      <div className="card mb">
        <label className="field">¿Cuántas horas a la semana puedes dedicar? <b style={{ color: 'var(--text)' }}>{hours} h</b><input type="range" min={1} max={40} value={hours} onChange={e => setHours(Number(e.target.value))} /></label>
        <p className="small mt-s" style={{ marginBottom: 0 }}>Compatibles con tu tiempo (orientativo): <b>{STYLES.filter(s => fits.includes(s.id)).map(s => s.name).join(', ') || 'ninguno: con tan poco tiempo, céntrate en estudiar'}</b>. No es una recomendación: tu evaluación y tu psicología importan tanto como el tiempo.</p>
      </div>
      <div className="row mb">
        <span className="small muted">Comparar (máx. 3):</span>
        {STYLES.map(s => <button key={s.id} className="chip" aria-pressed={cmp.includes(s.id)} onClick={() => setCmp(c => c.includes(s.id) ? c.filter(x => x !== s.id) : c.length >= 3 ? c : [...c, s.id])}>{s.name}</button>)}
      </div>
      {chosen.length === 0 ? <p className="muted">Elige al menos un estilo.</p> : (
        <div className="table-wrap">
          <table>
            <thead><tr><th></th>{chosen.map(s => <th key={s.id}>{s.name}</th>)}</tr></thead>
            <tbody>{rows.map(([l, f]) => <tr key={l}><td className="muted" style={{ width: 170 }}>{l}</td>{chosen.map(s => <td key={s.id}>{f(s)}</td>)}</tr>)}</tbody>
          </table>
        </div>
      )}
      <p className="xs muted mt">Valoraciones cualitativas y orientativas (1 = muy baja, 5 = muy alta) elaboradas con fines educativos. Más contexto en la lección <a href={href('/academia/leccion/que-es-trading')}>Qué es el trading</a>.</p>
    </div>
  )
}
