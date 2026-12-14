import { useMemo, useState } from 'react'
import { LineChart } from './Chart'
import { Classify } from './Exercises2'
import { rng } from '../lib/risk'
import { practiceCandles, sma } from '../lib/indicators'
import { num, uid } from '../lib/format'
import { setState } from '../lib/store'
import { toast } from './ui'

/** Ejercicios de los niveles 5 y 6 (pensar con datos y tu propio plan). */

/* ---------- Lanzar monedas ---------- */
export function CoinFlipsEx() {
  const [seed, setSeed] = useState(1)
  const [n, setN] = useState(10)
  const [p, setP] = useState(55)
  const path = useMemo(() => {
    const r = rng(seed * 97 + p)
    let wins = 0
    return Array.from({ length: n }, (_, i) => { if (r() < p / 100) wins++; return wins / (i + 1) * 100 })
  }, [seed, n, p])
  const final = path[path.length - 1]
  return (
    <div>
      <h3>¿Cuándo se nota tu ventaja?</h3>
      <p className="small muted" style={{ marginTop: 0 }}>Tu forma de operar acierta de verdad el {p} % de las veces. Mira qué porcentaje ves según cuántas operaciones hagas.</p>
      <div className="row">
        {[10, 100, 1000].map(k => <button key={k} className="chip" aria-pressed={n === k} onClick={() => setN(k)}>{k} operaciones</button>)}
        <button className="btn ghost sm" onClick={() => setSeed(s => s + 1)}>Repetir con otra suerte</button>
      </div>
      <label className="field mt-s">Acierto real: <b className="num">{p} %</b><input type="range" min={40} max={70} step={1} value={p} onChange={e => setP(Number(e.target.value))} /></label>
      <LineChart series={[{ name: 'Acierto observado', values: path, color: 'var(--amber)' }, { name: 'Acierto real', values: path.map(() => p), dashed: true, width: 1 }]} format={v => `${num(v, 0)} %`} xLabel="Operación" ariaLabel="Porcentaje de acierto observado" />
      <div className="callout mt-s"><p style={{ margin: 0 }}>Tras {n} operaciones ves un acierto del <b className="num">{num(final, 0)} %</b> (el real es {p} %). {n === 10 ? 'Con 10 operaciones puede salir casi cualquier cosa. Repite varias veces y verás lo que cambia.' : n === 100 ? 'Con 100 ya se acerca, pero todavía se desvía bastante.' : 'Con 1.000 la línea se pega al valor real: la suerte ya casi no pesa.'}</p></div>
    </div>
  )
}

/* ---------- Tamaño de muestra ---------- */
function runs(trades: number, count: number, seed: number): number[] {
  // Estrategia: 40 % de acierto, gana 2 R y pierde 1 R (esperanza +0,2 R).
  const r = rng(seed)
  return Array.from({ length: count }, () => { let t = 0; for (let i = 0; i < trades; i++) t += r() < 0.4 ? 2 : -1; return t })
}
export function SampleSizeEx() {
  const [trades, setTrades] = useState(20)
  const [seed, setSeed] = useState(3)
  const res = useMemo(() => runs(trades, 10, seed), [trades, seed])
  const max = Math.max(...res.map(Math.abs), 1)
  const best = Math.max(...res), worst = Math.min(...res)
  return (
    <div>
      <h3>Diez personas, la misma estrategia</h3>
      <p className="small muted" style={{ marginTop: 0 }}>Todas usan la misma estrategia: acierta el 40 %, gana 2 R y pierde 1 R (de media, +0,2 R por operación). Solo cambia la suerte.</p>
      <div className="row">
        {[20, 100, 500].map(k => <button key={k} className="chip" aria-pressed={trades === k} onClick={() => setTrades(k)}>{k} operaciones</button>)}
        <button className="btn ghost sm" onClick={() => setSeed(s => s + 1)}>Otra vez</button>
      </div>
      <div className="stack mt-s" style={{ gap: 4 }}>
        {res.map((v, i) => (
          <div key={i} className="row" style={{ gap: 8, alignItems: 'center' }}>
            <span className="xs muted" style={{ width: 70 }}>Persona {i + 1}</span>
            <div style={{ flex: 1, position: 'relative', height: 14, background: 'var(--bg)', borderRadius: 6 }}>
              <div style={{ position: 'absolute', left: '50%', top: 0, bottom: 0, width: 1, background: 'var(--border)' }} />
              <div style={{ position: 'absolute', top: 2, bottom: 2, borderRadius: 4, background: v >= 0 ? 'var(--green)' : 'var(--red)', left: v >= 0 ? '50%' : `${50 - Math.abs(v) / max * 50}%`, width: `${Math.abs(v) / max * 50}%` }} />
            </div>
            <b className={'num small ' + (v >= 0 ? 'pos' : 'neg')} style={{ width: 64, textAlign: 'right' }}>{v > 0 ? '+' : ''}{v} R</b>
          </div>
        ))}
      </div>
      <div className="callout mt-s"><p style={{ margin: 0 }}>Mejor: <b className="num">{best > 0 ? '+' : ''}{best} R</b> · Peor: <b className="num">{worst > 0 ? '+' : ''}{worst} R</b>. {trades === 20 ? 'Con 20 operaciones, unos parecen genios y otros un desastre… con la misma estrategia.' : trades === 100 ? 'Con 100, la mayoría ya está en positivo, pero aún hay diferencias grandes.' : 'Con 500, todos se parecen: la ventaja sale a la luz y la suerte casi no pesa.'}</p></div>
    </div>
  )
}

/* ---------- Laboratorio de sobreajuste ---------- */
function maStrategy(closes: number[], n: number, from: number, to: number): number {
  // Comprado cuando el cierre está por encima de la media; fuera si no. Rentabilidad en %.
  const ma = sma(closes, n)
  let eq = 1
  for (let i = Math.max(from, 1); i < to; i++) {
    if (Number.isFinite(ma[i - 1]) && closes[i - 1] > ma[i - 1]) eq *= closes[i] / closes[i - 1] * (1 - 0.0005)
  }
  return (eq - 1) * 100
}
export function OverfitLabEx() {
  const [seed, setSeed] = useState(9)
  const data = useMemo(() => practiceCandles(seed, 500, { vol: 0.012 }).map(k => k.c), [seed])
  const half = 300
  const tests = useMemo(() => Array.from({ length: 50 }, (_, k) => {
    const n = k + 5
    return { n, past: maStrategy(data, n, 0, half), future: maStrategy(data, n, half, data.length) }
  }), [data])
  const best = tests.reduce((a, b) => b.past > a.past ? b : a)
  const [shown, setShown] = useState(false)
  return (
    <div>
      <h3>La media "mágica" <span className="badge" style={{ marginLeft: 6 }}>Datos de práctica (azar)</span></h3>
      <p className="small muted" style={{ marginTop: 0 }}>Regla: estar comprado cuando el precio está por encima de su media móvil. Hemos probado 50 medias distintas (de 5 a 54 sesiones) en las primeras 300 sesiones. Los precios son puro azar.</p>
      <LineChart series={[{ name: 'Precio', values: data }]} format={v => num(v, 0)} xLabel="Sesión (las primeras 300 son el pasado; el resto, el futuro)" ariaLabel="Precios de práctica" />
      <div className="grid g2 mt-s">
        <div className="classify-item"><div className="xs muted">La mejor en el pasado</div><b>Media de {best.n} sesiones</b><div className={'num ' + (best.past >= 0 ? 'pos' : 'neg')} style={{ fontSize: '1.3rem', fontWeight: 700 }}>{best.past >= 0 ? '+' : ''}{num(best.past, 1)} %</div></div>
        <div className="classify-item"><div className="xs muted">La misma media, en datos nuevos</div>
          {shown ? <><b>Media de {best.n} sesiones</b><div className={'num ' + (best.future >= 0 ? 'pos' : 'neg')} style={{ fontSize: '1.3rem', fontWeight: 700 }}>{best.future >= 0 ? '+' : ''}{num(best.future, 1)} %</div></> : <button className="btn primary sm mt-s" onClick={() => setShown(true)}>Probarla en el futuro</button>}
        </div>
      </div>
      {shown && <div className="callout mt-s"><p style={{ margin: 0 }}>{best.future < best.past / 2 ? 'Lo de siempre: la que mejor encajó con el pasado no repite. No tenía nada especial; encajó por casualidad. Eso es el sobreajuste.' : 'Esta vez aguantó algo mejor, pero recuerda que los precios son azar: cualquier parecido es suerte. Prueba con otros datos.'}</p>
        <button className="btn ghost sm mt-s" onClick={() => { setSeed(s => s + 1); setShown(false) }}>Repetir con otros datos</button></div>}
    </div>
  )
}

/* ---------- Clasificar ---------- */
export function ClassifyJudgmentEx() {
  return <Classify title="¿Juicio con datos o por una operación?" intro="¿Cómo está evaluando Aitor su trading?" options={['Con datos', 'Por una operación']} items={[
    { text: '"He perdido hoy, mi estrategia no sirve."', answer: 'Por una operación', why: 'Un día no dice casi nada.' },
    { text: '"En las últimas 60 operaciones cumplí el plan el 90 % y mi media es +0,1 R."', answer: 'Con datos', why: 'Muestra amplia y mirando el proceso.' },
    { text: '"Esta semana he ganado 4 R, voy a subir el tamaño."', answer: 'Por una operación', why: 'Una semana buena es muy poca muestra.' },
    { text: '"Las operaciones fuera del plan me salen peor: de 15, 11 fueron pérdidas."', answer: 'Con datos', why: 'Un patrón medido en el diario.' },
  ]} />
}

export function ClassifyRulesEx() {
  return <Classify title="¿Regla clara o ambigua?" intro="Una regla clara la aplicaría igual cualquier persona." options={['Clara', 'Ambigua']} items={[
    { text: 'Compro si la vela diaria cierra por encima de la media de 50 sesiones.', answer: 'Clara', why: 'Cualquiera haría lo mismo.' },
    { text: 'Compro cuando vea que tiene fuerza.', answer: 'Ambigua', why: '"Fuerza" depende de quién mire.' },
    { text: 'Stop a 2 ATR por debajo del precio de entrada.', answer: 'Clara', why: 'Se calcula sin dudas.' },
    { text: 'Salgo cuando me parezca que ya ha subido bastante.', answer: 'Ambigua', why: '"Bastante" no es una regla.' },
    { text: 'Arriesgo el 0,5 % de la cuenta por operación.', answer: 'Clara', why: 'Número exacto.' },
  ]} />
}

/* ---------- Plan en una página ---------- */
const PLAN_FIELDS = [
  { id: 'mercados', label: 'Mercados y temporalidad', ph: 'Ej.: EUR/USD, velas diarias' },
  { id: 'horario', label: 'Cuándo opero', ph: 'Ej.: lunes, miércoles y sábado a las 18:00' },
  { id: 'entrada', label: 'Regla de entrada', ph: 'Ej.: cierre por encima de la media de 50 y del máximo de 20 velas' },
  { id: 'stop', label: 'Stop y salida', ph: 'Ej.: stop a 2 ATR; salida a 2 R o cierre bajo la media' },
  { id: 'riesgo', label: 'Riesgo y límites', ph: 'Ej.: 0,5 % por operación; máx. 2 al día; paro tras 2 pérdidas' },
  { id: 'noticias', label: 'Días de noticias', ph: 'Ej.: no entro media hora antes de un dato fuerte' },
]
export function PlanPageEx() {
  const [v, setV] = useState<Record<string, string>>({})
  const filled = PLAN_FIELDS.filter(f => (v[f.id] ?? '').trim().length >= 3).length
  const save = () => {
    const now = new Date().toISOString()
    const body = PLAN_FIELDS.map(f => `${f.label}: ${(v[f.id] ?? '').trim()}`).join('\n')
    setState(s => ({ ...s, notes: [{ id: uid('n'), title: 'Mi plan de trading (una página)', body, folder: 'Estrategias', tags: ['plan'], favorite: true, links: [], images: [], createdAt: now, updatedAt: now }, ...s.notes] }))
    toast('Plan guardado en tu cuaderno (carpeta Estrategias)')
  }
  return (
    <div>
      <h3>Escribe tu plan en una página</h3>
      <p className="small muted" style={{ marginTop: 0 }}>Rellena cada apartado con lo que has decidido durante el curso. Se guarda en tu cuaderno.</p>
      <div className="grid g2">
        {PLAN_FIELDS.map(f => (
          <label key={f.id} className="field">{f.label}<textarea rows={2} maxLength={240} placeholder={f.ph} value={v[f.id] ?? ''} onChange={e => setV(x => ({ ...x, [f.id]: e.target.value }))} /></label>
        ))}
      </div>
      <div className="row mt-s"><button className="btn primary sm" disabled={filled < PLAN_FIELDS.length} onClick={save}>Guardar mi plan</button><span className="xs muted">{filled} de {PLAN_FIELDS.length} apartados</span></div>
    </div>
  )
}

/* ---------- Revisión del diario ---------- */
const SAMPLE = [
  { r: 2, plan: true }, { r: -1, plan: true }, { r: -1, plan: false }, { r: 2, plan: true }, { r: -1, plan: true },
  { r: 2, plan: true }, { r: -1, plan: false }, { r: -1, plan: false }, { r: 2, plan: true }, { r: -1, plan: true },
]
export function JournalReviewEx() {
  const [pick, setPick] = useState<number | null>(null)
  const n = SAMPLE.length
  const wins = SAMPLE.filter(t => t.r > 0).length
  const mean = SAMPLE.reduce((a, t) => a + t.r, 0) / n
  const inPlan = SAMPLE.filter(t => t.plan)
  const outPlan = SAMPLE.filter(t => !t.plan)
  const meanIn = inPlan.reduce((a, t) => a + t.r, 0) / inPlan.length
  const meanOut = outPlan.reduce((a, t) => a + t.r, 0) / outPlan.length
  const options = ['Cambiar de estrategia', 'Dejar de saltarme el plan', 'Subir el tamaño', 'Operar más']
  return (
    <div>
      <h3>Revisa estas 10 operaciones <span className="badge" style={{ marginLeft: 6 }}>Datos de práctica</span></h3>
      <div className="row" style={{ gap: 6 }}>{SAMPLE.map((t, i) => <span key={i} className={'badge ' + (t.r > 0 ? 'green' : '')} title={t.plan ? 'Dentro del plan' : 'Fuera del plan'}>{t.r > 0 ? '+' : ''}{t.r} R{t.plan ? '' : ' ⚠'}</span>)}</div>
      <p className="xs muted">⚠ = operación fuera del plan.</p>
      <div className="grid g3 mt-s">
        <div><div className="xs muted">Acierto</div><b className="num">{num(wins / n * 100, 0)} %</b></div>
        <div><div className="xs muted">Media por operación</div><b className="num">{num(mean, 2)} R</b></div>
        <div><div className="xs muted">Cumplimiento del plan</div><b className="num">{num(inPlan.length / n * 100, 0)} %</b></div>
        <div><div className="xs muted">Media dentro del plan</div><b className="num pos">{num(meanIn, 2)} R</b></div>
        <div><div className="xs muted">Media fuera del plan</div><b className="num neg">{num(meanOut, 2)} R</b></div>
      </div>
      <p className="small mt-s"><b>¿Qué mejorarías primero?</b></p>
      <div className="row">{options.map((o, i) => <button key={o} className={'chip' + (pick === null ? '' : i === 1 ? ' ok' : i === pick ? ' bad' : '')} disabled={pick !== null} onClick={() => setPick(i)}>{o}</button>)}</div>
      {pick !== null && <p className={'small ' + (pick === 1 ? 'pos' : 'neg')}>{pick === 1 ? '✓ Exacto. ' : '✗ Mira los datos. '}<span className="muted">Dentro del plan la media es positiva; fuera, todas fueron pérdidas. La estrategia no es el problema: lo es saltársela.</span></p>}
    </div>
  )
}

/* ---------- ¿Listo para el dinero real? ---------- */
const READY = [
  'He hecho al menos 100 operaciones en la cuenta de práctica y están apuntadas en el diario.',
  'He cumplido mi plan en 9 de cada 10 operaciones.',
  'Mi resultado medio, después de costes, es positivo.',
  'Tengo mi plan escrito en una página y lo entiendo.',
  'He comprobado en la CNMV que el bróker está autorizado.',
  'El dinero que voy a usar lo puedo perder sin que afecte a mi vida.',
  'Voy a empezar sin apalancamiento y con un riesgo por operación menor que en práctica.',
]
export function ReadyCheckEx() {
  const [on, setOn] = useState<Record<number, boolean>>({})
  const count = READY.filter((_, i) => on[i]).length
  const status = count === READY.length ? { t: 'Cumples todas. Puedes plantearte empezar con muy poco dinero, y revisar al mes si sigues tu plan igual que en práctica.', c: 'ok' } : count >= 5 ? { t: `Casi: te faltan ${READY.length - count}. Sin prisa; complétalas primero en la cuenta de práctica.`, c: 'warn' } : { t: 'Aún no. Sigue en la cuenta de práctica: es gratis y es donde se aprende.', c: 'warn' }
  return (
    <div>
      <h3>¿Estás listo para el dinero real?</h3>
      <p className="small muted" style={{ marginTop: 0 }}>Marca solo lo que sea verdad hoy. Es para ti; nadie más lo ve.</p>
      <div className="stack" style={{ gap: 6 }}>
        {READY.map((r, i) => <label key={i} className="checkline"><input type="checkbox" checked={!!on[i]} onChange={e => setOn(o => ({ ...o, [i]: e.target.checked }))} />{r}</label>)}
      </div>
      <div style={{ height: 12, borderRadius: 6, background: 'var(--bg)', overflow: 'hidden', marginTop: 12 }}><div style={{ width: `${count / READY.length * 100}%`, height: '100%', background: count === READY.length ? 'var(--green)' : 'var(--amber)' }} /></div>
      <div className={'callout mt-s ' + status.c}><p style={{ margin: 0 }}><b>{count} de {READY.length}.</b> {status.t}</p></div>
    </div>
  )
}

/* ---------- Carta a tu yo del futuro ---------- */
export function FutureLetterEx() {
  const [text, setText] = useState('')
  const [saved, setSaved] = useState(false)
  const save = () => {
    const now = new Date().toISOString()
    setState(s => ({ ...s, notes: [{ id: uid('n'), title: 'El trader que quiero ser', body: text.trim(), folder: 'Psicología', tags: ['compromiso'], favorite: true, links: [], images: [], createdAt: now, updatedAt: now }, ...s.notes] }))
    setSaved(true)
    toast('Guardado en tu cuaderno (carpeta Psicología)')
  }
  return (
    <div>
      <h3>Escribe el trader que quieres ser</h3>
      <p className="small muted" style={{ marginTop: 0 }}>Unas líneas para ti mismo: cómo quieres comportarte, qué harás en los días malos. Se guarda en tu cuaderno para releerlo cada mes.</p>
      <textarea rows={5} maxLength={1200} style={{ width: '100%' }} className="input" placeholder="Quiero ser un trader que…" value={text} onChange={e => { setText(e.target.value); setSaved(false) }} aria-label="Tu carta" />
      <div className="row mt-s"><button className="btn primary sm" disabled={text.trim().length < 20 || saved} onClick={save}>{saved ? 'Guardado ✓' : 'Guardar en mi cuaderno'}</button></div>
      {saved && <div className="callout ok mt-s"><p style={{ margin: 0 }}>¡Enhorabuena por llegar hasta aquí! Tu esfuerzo no pasa de largo. Ahora toca repetir tu proceso, día a día.</p></div>}
    </div>
  )
}
