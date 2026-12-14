import { useMemo, useState } from 'react'
import { CandleChart } from './CandleChart'
import { LineChart } from './Chart'
import { Classify } from './Exercises2'
import { aggregate, atr, practiceCandles, rsi, sma, type Candle } from '../lib/indicators'
import { positionSize } from '../lib/risk'
import { eur, num } from '../lib/format'

/** Ejercicios del Nivel 3 (leer gráficos). Todos los precios son de práctica, generados al azar. */

const Fict = () => <span className="badge" style={{ marginLeft: 6 }}>Datos de práctica</span>
const money = (v: number) => eur(v)

/* ---------- Construye una vela ---------- */
export function CandleBuilderEx() {
  const [o, setO] = useState(100)
  const [c, setC] = useState(104)
  const [h, setH] = useState(106)
  const [l, setL] = useState(99)
  const hi = Math.max(h, o, c), lo = Math.min(l, o, c)
  const up = c >= o
  const upper = hi - Math.max(o, c), lower = Math.min(o, c) - lo, body = Math.abs(c - o)
  const read = body < (hi - lo) * 0.1 ? 'Cuerpo casi inexistente: el precio terminó prácticamente donde empezó. Hubo dudas entre compradores y vendedores.'
    : upper > body * 1.5 ? 'Mecha larga arriba: llegó a subir bastante, pero los vendedores lo empujaron de vuelta.'
    : lower > body * 1.5 ? 'Mecha larga abajo: llegó a bajar bastante, pero los compradores lo recuperaron.'
    : up ? 'Vela verde con cuerpo claro: en este periodo mandaron los compradores.' : 'Vela roja con cuerpo claro: en este periodo mandaron los vendedores.'
  const slider = (label: string, v: number, set: (n: number) => void) => (
    <label className="field">{label}: <b className="num">{money(v)}</b><input type="range" min={90} max={110} step={0.5} value={v} onChange={e => set(Number(e.target.value))} /></label>
  )
  return (
    <div>
      <h3>Construye tu vela <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>Mueve los cuatro precios y mira cómo cambia la vela. Empieza con el ejemplo de la lección.</p>
      <div className="grid g2" style={{ alignItems: 'center' }}>
        <div className="stack" style={{ gap: 6 }}>
          {slider('Apertura', o, setO)}{slider('Cierre', c, setC)}{slider('Máximo', h, setH)}{slider('Mínimo', l, setL)}
        </div>
        <div style={{ maxWidth: 220, margin: '0 auto', width: '100%' }}>
          <CandleChart candles={[{ o, h: hi, l: lo, c, v: 0 }]} height={260} ariaLabel="Tu vela" format={v => num(v, 0)} />
        </div>
      </div>
      <div className={'callout mt-s ' + (up ? 'ok' : 'warn')}><p style={{ margin: 0 }}><b>{up ? 'Vela verde' : 'Vela roja'}.</b> {read}</p></div>
      {(h < Math.max(o, c) || l > Math.min(o, c)) && <p className="xs muted">El máximo no puede quedar por debajo del cuerpo ni el mínimo por encima: lo he ajustado para que la vela tenga sentido.</p>}
    </div>
  )
}

/* ---------- Temporalidades ---------- */
const TF_BASE = (() => {
  // 10 "días" de 24 velas horarias: tendencia de fondo alcista con ruido.
  const c = practiceCandles(31, 240, { start: 100, drift: 0.0009, vol: 0.006 })
  return c
})()
export function TimeframesEx() {
  const [tf, setTf] = useState<'1h' | '4h' | '1d'>('1h')
  const view: Candle[] = tf === '1h' ? TF_BASE.slice(-40) : tf === '4h' ? aggregate(TF_BASE, 4).slice(-40) : aggregate(TF_BASE, 24)
  const first = view[0].o, last = view[view.length - 1].c
  const ch = (last / first - 1) * 100
  return (
    <div>
      <h3>El mismo precio, tres zooms <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>Cambia el tiempo de cada vela. Los precios son los mismos; solo cambia cómo de cerca miras.</p>
      <div className="row">
        {([['1h', 'Velas de 1 hora (últimas 40)'], ['4h', 'Velas de 4 horas'], ['1d', 'Velas diarias']] as const).map(([k, t]) => <button key={k} className="chip" aria-pressed={tf === k} onClick={() => setTf(k)}>{t}</button>)}
      </div>
      <div className="mt-s"><CandleChart candles={view} ariaLabel={`Gráfico con velas de ${tf}`} format={v => num(v, 1)} /></div>
      <p className="small">En esta vista el precio {ch >= 0 ? 'sube' : 'baja'} un <b className="num">{num(Math.abs(ch), 1)} %</b>. {tf === '1h' ? 'De cerca hay mucho ruido: subidas y bajadas cortas que confunden.' : tf === '4h' ? 'Con algo más de distancia, la dirección se ve mejor.' : 'De lejos se ve la dirección de fondo de estos 10 días.'}</p>
      <p className="xs muted">Prueba a comparar 1 hora con diario: ¿te contarían la misma historia?</p>
    </div>
  )
}

/* ---------- ¿Tendencia o rango? ---------- */
const TRENDS: { seed: number; drift: number; answer: 'Alcista' | 'Bajista' | 'Rango'; why: string }[] = [
  { seed: 3, drift: 0.006, answer: 'Alcista', why: 'Escalones hacia arriba: máximos y mínimos cada vez más altos.' },
  { seed: 8, drift: -0.006, answer: 'Bajista', why: 'Escalones hacia abajo: máximos y mínimos cada vez más bajos.' },
  { seed: 21, drift: 0, answer: 'Rango', why: 'Va de lado: sube y baja sin una dirección clara.' },
  { seed: 5, drift: 0.005, answer: 'Alcista', why: 'Con retrocesos, pero cada subida llega más alto.' },
]
function rangeLike(seed: number): Candle[] {
  // Oscila alrededor de 100 para que el rango se vea claro.
  const base = practiceCandles(seed, 40, { vol: 0.01 })
  return base.map((k, i) => { const target = 100 + 4 * Math.sin(i / 3.2); const f = target / k.o; return { o: k.o * f, h: k.h * f, l: k.l * f, c: k.c * f * (1 + 0.004 * Math.sin(i)), v: k.v } })
}
export function TrendSpotEx() {
  const charts = useMemo(() => TRENDS.map(t => t.answer === 'Rango' ? rangeLike(t.seed) : practiceCandles(t.seed, 40, { drift: t.drift, vol: 0.011 })), [])
  const [picked, setPicked] = useState<Record<number, string>>({})
  const right = TRENDS.filter((t, i) => picked[i] === t.answer).length
  return (
    <div>
      <h3>¿Alcista, bajista o de lado? <Fict /></h3>
      <div className="grid g2">
        {TRENDS.map((t, i) => {
          const p = picked[i]
          return (
            <div key={i} className="classify-item">
              <CandleChart candles={charts[i]} height={150} ariaLabel={`Gráfico ${i + 1}`} format={v => num(v, 0)} />
              <div className="row mt-s">{(['Alcista', 'Bajista', 'Rango'] as const).map(o => (
                <button key={o} className={'chip' + (p ? (o === t.answer ? ' ok' : o === p ? ' bad' : '') : '')} disabled={!!p} onClick={() => setPicked(x => ({ ...x, [i]: o }))}>{o}</button>
              ))}</div>
              {p && <p className={'small ' + (p === t.answer ? 'pos' : 'neg')} style={{ margin: '6px 0 0' }}>{p === t.answer ? '✓ Bien. ' : `✗ Era «${t.answer}». `}<span className="muted">{t.why}</span></p>}
            </div>
          )
        })}
      </div>
      {Object.keys(picked).length === TRENDS.length && <div className="row between mt-s"><b>{right} de {TRENDS.length} acertadas</b><button className="btn ghost sm" onClick={() => setPicked({})}>Repetir</button></div>}
    </div>
  )
}

/* ---------- ¿Real o azar? ---------- */
export function RandomOrRealEx() {
  const [round, setRound] = useState(0)
  const charts = useMemo(() => [0, 1, 2, 3].map(k => practiceCandles(100 + round * 7 + k, 50, { vol: 0.013 })), [round])
  const [pick, setPick] = useState<number | null>(null)
  return (
    <div>
      <h3>¿Cuál de estos gráficos es de un mercado real?</h3>
      <p className="small muted" style={{ marginTop: 0 }}>Mira bien las tendencias, los techos y los suelos. Elige el que te parezca real.</p>
      <div className="grid g2">
        {charts.map((c, i) => (
          <button key={i} className="classify-item" style={{ textAlign: 'left', cursor: pick === null ? 'pointer' : 'default', outline: pick === i ? '2px solid var(--green)' : undefined }} disabled={pick !== null} onClick={() => setPick(i)} aria-label={`Elegir gráfico ${i + 1}`}>
            <CandleChart candles={c} height={140} ariaLabel={`Gráfico ${i + 1}`} format={v => num(v, 0)} />
            <div className="small">Gráfico {i + 1}</div>
          </button>
        ))}
      </div>
      {pick !== null && (
        <div className="callout mt-s ok">
          <p style={{ margin: 0 }}><b>Sorpresa: los cuatro son azar.</b> Los ha dibujado el ordenador "lanzando monedas". Aun así tienen subidas, bajadas, techos y suelos que parecen de verdad. Por eso un patrón bonito, por sí solo, no demuestra nada.</p>
          <button className="btn ghost sm mt-s" onClick={() => { setPick(null); setRound(r => r + 1) }}>Probar con otros cuatro</button>
        </div>
      )}
    </div>
  )
}

/* ---------- Encuentra el soporte ---------- */
const SR = (() => {
  const base = practiceCandles(77, 60, { vol: 0.009 })
  // Fuerza rebotes cerca de 95 para que haya un suelo visible.
  return base.map((k, i) => { const t = 100 + 4 * Math.sin(i / 4) + (i % 16 < 2 ? -1 : 0); const f = t / k.c; const c = { o: k.o * f, h: k.h * f, l: k.l * f, c: t, v: k.v }; if (Math.sin(i / 4) < -0.92) c.l = 95 - 0.2 * ((i * 7) % 3) / 3; return c })
})()
export function SrLevelsEx() {
  const [level, setLevel] = useState(100)
  const touches = SR.filter(k => k.l <= level + 0.4 && k.l >= level - 0.6).length
  const best = level >= 94.5 && level <= 95.6
  return (
    <div>
      <h3>Encuentra el suelo <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>Mueve la línea hasta la zona donde el precio ha dejado de bajar varias veces.</p>
      <CandleChart candles={SR} level={{ value: level, label: `Tu línea: ${money(level)}` }} ariaLabel="Gráfico para buscar el soporte" format={v => num(v, 0)} />
      <label className="field">Línea en: <b className="num">{money(level)}</b><input type="range" min={92} max={108} step={0.1} value={level} onChange={e => setLevel(Number(e.target.value))} /></label>
      <div className={'callout mt-s ' + (best ? 'ok' : '')}>
        <p style={{ margin: 0 }}>{best ? `¡Eso es! El precio ha tocado esta zona ${touches} veces y ha rebotado. Es un soporte: un suelo donde aparecieron compradores.` : touches >= 2 ? `Aquí el precio ha tocado ${touches} veces. Hay algo, pero busca la zona más clara: la más baja donde rebota una y otra vez.` : 'Aquí casi no hay toques. Sigue buscando: el suelo está donde el precio frena una y otra vez.'}</p>
      </div>
    </div>
  )
}

/* ---------- Clasificar ---------- */
export function ClassifyBreakoutEx() {
  return <Classify title="¿Qué harías con esta ruptura?" intro="Tu plan dice: entras solo si la vela cierra por encima del techo, con stop por debajo y riesgo del 1 %." options={['Cumple el plan', 'No cumple']} items={[
    { text: 'El precio asoma por encima del techo, pero la vela aún no ha cerrado.', answer: 'No cumple', why: 'Tu regla pide esperar al cierre. Muchas falsas rupturas son así.' },
    { text: 'La vela cierra claramente por encima del techo con volumen alto. Pones el stop por debajo y arriesgas el 1 %.', answer: 'Cumple el plan', why: 'Cierre, stop y riesgo según tu regla.' },
    { text: 'Rompe con fuerza y entras con el doble de tamaño porque "esta va en serio".', answer: 'No cumple', why: 'El tamaño no cambia por una corazonada.' },
    { text: 'Rompe, cierra por encima, y al día siguiente vuelve un poco hacia el techo (retroceso). Entras con stop por debajo y 1 %.', answer: 'Cumple el plan', why: 'Entrar en el retroceso también respeta tu regla y deja el stop más cerca.' },
    { text: 'Entras en la ruptura y, cuando vuelve dentro, quitas el stop para "darle aire".', answer: 'No cumple', why: 'Quitar el stop es la forma más rápida de convertir una falsa ruptura en una gran pérdida.' },
  ]} />
}

export function ClassifyVolumeEx() {
  return <Classify title="¿Movimiento con fuerza o sospechoso?" intro="Fíjate en el volumen que acompaña al movimiento." options={['Con fuerza', 'Sospechoso']} items={[
    { text: 'Rompe su techo con el triple de volumen de lo normal tras presentar resultados.', answer: 'Con fuerza', why: 'Mucha gente detrás del movimiento.' },
    { text: 'Sube un 3 % un viernes por la tarde con la mitad de volumen de lo normal.', answer: 'Sospechoso', why: 'Pocos participantes: es más fácil que se dé la vuelta.' },
    { text: 'Cae con fuerza y el volumen es el más alto del año.', answer: 'Con fuerza', why: 'Mucha gente vendiendo: la caída tiene participación.' },
    { text: 'Rompe un soporte el día de Nochebuena, con el mercado medio vacío.', answer: 'Sospechoso', why: 'En días festivos hay poco volumen y los movimientos engañan más.' },
  ]} />
}

export function ClassifyFearEx() {
  return <Classify title="¿Prudencia o miedo que bloquea?" intro="Lee cada pensamiento antes de una operación que cumple tu plan." options={['Prudencia sana', 'Miedo que bloquea']} items={[
    { text: '"Cumple el plan, pero voy a esperar a otra confirmación, por si acaso."', answer: 'Miedo que bloquea', why: 'Esa confirmación no está en tu plan: es miedo disfrazado.' },
    { text: '"He perdido 3 seguidas; entro, pero con la mitad de tamaño, como dice mi plan para rachas."', answer: 'Prudencia sana', why: 'Sigues el plan y reduces el miedo con menos tamaño.' },
    { text: '"Hoy he dormido fatal y la charla dice pausa. Hoy solo estudio."', answer: 'Prudencia sana', why: 'Tu propio plan dice parar cuando no estás bien.' },
    { text: '"Seguro que esta también sale mal, como las anteriores."', answer: 'Miedo que bloquea', why: 'Las pérdidas anteriores no cambian la siguiente operación.' },
    { text: '"El riesgo es el 1 %, está aceptado. Si sale mal, lo apunto y sigo."', answer: 'Prudencia sana', why: 'Esa es justo la mentalidad que buscamos.' },
  ]} />
}

export function ClassifyIndicatorsEx() {
  return <Classify title="¿Útil para tu plan o ruido?" intro="Imagina tu gráfico de principiante. ¿Te ayuda o te lía?" options={['Útil', 'Ruido']} items={[
    { text: 'Una media móvil de 50 sesiones para ver la dirección general.', answer: 'Útil', why: 'Sencilla y con un uso claro.' },
    { text: 'Tres osciladores distintos que miden casi lo mismo (RSI, estocástico y CCI).', answer: 'Ruido', why: 'Repiten información y cuando discrepan te hacen dudar.' },
    { text: 'El ATR para decidir dónde poner el stop.', answer: 'Útil', why: 'Te ayuda a dejar el stop fuera del ruido normal.' },
    { text: 'Un indicador nuevo que viste ayer en un vídeo y aún no sabes explicar.', answer: 'Ruido', why: 'Si no lo entiendes, no lo puedes usar bien.' },
    { text: 'Tus zonas de soporte y resistencia marcadas.', answer: 'Útil', why: 'Dicen dónde entrar y dónde tu idea deja de valer.' },
  ]} />
}

/* ---------- Media móvil ---------- */
const MA_DATA = practiceCandles(44, 120, { drift: 0.0015, vol: 0.012 })
export function MovingAverageEx() {
  const [n, setN] = useState(20)
  const closes = MA_DATA.map(k => k.c)
  const ma = useMemo(() => sma(closes, n), [n, closes])
  const last = closes[closes.length - 1], lastMa = ma[ma.length - 1]
  const crosses = closes.reduce((acc, c, i) => i > 0 && Number.isFinite(ma[i - 1]) && Number.isFinite(ma[i]) && (closes[i - 1] - ma[i - 1]) * (c - ma[i]) < 0 ? acc + 1 : acc, 0)
  return (
    <div>
      <h3>Juega con la media móvil <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>Cambia cuántas sesiones usa la media y mira cómo cambia la línea.</p>
      <label className="field">Media de <b className="num">{n}</b> sesiones<input type="range" min={3} max={60} step={1} value={n} onChange={e => setN(Number(e.target.value))} /></label>
      <LineChart series={[{ name: 'Precio', values: closes }, { name: `Media de ${n}`, values: ma, width: 2.5, color: 'var(--amber)' }]} format={v => num(v, 0)} xLabel="Sesión" ariaLabel="Precio y media móvil" />
      <div className="grid g3 mt-s">
        <div><div className="xs muted">Precio ahora</div><b className="num">{money(last)}</b></div>
        <div><div className="xs muted">Media ahora</div><b className="num">{money(lastMa)}</b></div>
        <div><div className="xs muted">Veces que el precio cruzó la media</div><b className="num">{crosses}</b></div>
      </div>
      <p className="small mt-s">{n <= 10 ? 'Media corta: sigue de cerca al precio, pero lo cruza muchas veces (muchas señales falsas).' : n >= 40 ? 'Media larga: muy suave y con pocos cruces, pero llega tarde a los cambios.' : 'Media intermedia: un equilibrio entre seguir al precio y no hacer caso al ruido.'}</p>
    </div>
  )
}

/* ---------- RSI ---------- */
const RSI_DATA = practiceCandles(12, 140, { drift: 0.003, vol: 0.011 })
export function RsiLabEx() {
  const closes = RSI_DATA.map(k => k.c)
  const r = useMemo(() => rsi(closes, 14), [closes])
  const over = r.filter(v => v > 70).length
  const firstOver = r.findIndex(v => v > 70)
  const after = firstOver >= 0 ? (closes[closes.length - 1] / closes[firstOver] - 1) * 100 : 0
  return (
    <div>
      <h3>RSI "sobrecomprado"… ¿y luego qué? <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>Arriba, el precio. Abajo, su RSI de 14 sesiones con las rayas de 30 y 70.</p>
      <LineChart series={[{ name: 'Precio', values: closes }]} format={v => num(v, 0)} height={170} ariaLabel="Precio" />
      <LineChart series={[{ name: 'RSI', values: r, color: 'var(--amber)' }, { name: '70', values: r.map(() => 70), dashed: true, width: 1, color: 'var(--red)' }, { name: '30', values: r.map(() => 30), dashed: true, width: 1, color: 'var(--text-3)' }]} format={v => num(v, 0)} height={130} xLabel="Sesión" ariaLabel="RSI de 14 sesiones" />
      <div className="callout mt-s">
        <p style={{ margin: 0 }}>El RSI pasó de 70 por primera vez en la sesión {firstOver}. Quien vendió ahí "porque estaba sobrecomprado" vio después que el precio {after >= 0 ? 'subió' : 'bajó'} otro <b className="num">{num(Math.abs(after), 1)} %</b>. En total, el RSI estuvo por encima de 70 en {over} sesiones. Sobrecomprado no significa "va a bajar".</p>
      </div>
    </div>
  )
}

/* ---------- Stop con ATR ---------- */
const ATR_DATA = practiceCandles(58, 60, { start: 50, vol: 0.018 })
export function AtrStopEx() {
  const [mult, setMult] = useState(2)
  const [riskPct, setRiskPct] = useState(1)
  const capital = 10000
  const a = useMemo(() => atr(ATR_DATA, 14), [])
  const lastAtr = a[a.length - 1]
  const entry = ATR_DATA[ATR_DATA.length - 1].c
  const stop = entry - mult * lastAtr
  const res = positionSize({ capital, riskPct, entry, stop, pointValue: 1, lotStep: 1 })
  const units = 'error' in res ? 0 : res.units
  return (
    <div>
      <h3>Pon el stop con el ATR <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>Cuenta de {eur(capital, 0)}. La acción está a {money(entry)} y su ATR de 14 sesiones es {money(lastAtr)}: eso se mueve de media cada día.</p>
      <CandleChart candles={ATR_DATA.slice(-40)} level={{ value: stop, label: `Stop: ${money(stop)}`, color: 'var(--red)' }} ariaLabel="Gráfico con el stop" format={v => num(v, 1)} />
      <div className="grid g2">
        <label className="field">Distancia del stop: <b className="num">{num(mult, 1)} × ATR</b><input type="range" min={0.5} max={4} step={0.5} value={mult} onChange={e => setMult(Number(e.target.value))} /></label>
        <label className="field">Riesgo por operación: <b className="num">{num(riskPct, 1)} %</b><input type="range" min={0.25} max={2} step={0.25} value={riskPct} onChange={e => setRiskPct(Number(e.target.value))} /></label>
      </div>
      <div className="grid g3 mt-s">
        <div><div className="xs muted">Stop en</div><b className="num">{money(stop)}</b></div>
        <div><div className="xs muted">Acciones a comprar</div><b className="num" style={{ fontSize: '1.3rem' }}>{num(units, 0)}</b></div>
        <div><div className="xs muted">Si salta el stop pierdes</div><b className="num neg">−{eur(units * (entry - stop))}</b></div>
      </div>
      <p className="small mt-s">{mult < 1 ? 'Stop más cerca que el movimiento normal de un día: lo más probable es que salte por puro ruido.' : mult > 3 ? 'Stop muy lejos: pocas acciones y tardarás en saber si te equivocaste.' : 'Stop fuera del ruido normal. Fíjate: muevas lo que muevas, la pérdida máxima se queda en tu % de riesgo.'}</p>
    </div>
  )
}
