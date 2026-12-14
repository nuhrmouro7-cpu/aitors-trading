import { useEffect, useMemo, useState } from 'react'
import { PageHead } from '../components/ui'
import { Icon } from '../components/Icon'
import { CandleChart } from '../components/CandleChart'
import { openAskClaude } from '../components/AskClaude'
import { useStore } from '../lib/store'
import { href } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import { eur, num } from '../lib/format'
import { sma } from '../lib/indicators'
import {
  beginnerChecks, lightOfMove, lightOfRisk, moveLabel, openInSlot, plainSummary, statsOf, toCandles, trendLabel,
  type Light, type MarketAsset, type MarketFile, type Stats,
} from '../lib/marketStats'

/**
 * Mercados hoy: datos reales de cierre diario, explicados de forma muy visual
 * (petición del usuario, 14-dic-2026). Describe lo que ha pasado; no recomienda comprar ni vender.
 */

const EMOJI: Record<string, string> = { oro: '🥇', plata: '🥈', brent: '🛢️', ibex: '🇪🇸', sp500: '🇺🇸', nasdaq: '💻', dax: '🇩🇪', eurusd: '💶', bitcoin: '₿', ethereum: '◆' }
const COLOR: Record<Light, string> = { verde: 'var(--green)', ambar: 'var(--amber)', rojo: 'var(--red)' }
const DOT: Record<Light, string> = { verde: '🟢', ambar: '🟡', rojo: '🔴' }

let cache: Promise<MarketFile | null> | null = null
function loadMarkets(): Promise<MarketFile | null> {
  if (!cache) cache = fetch('./data/markets.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() as Promise<MarketFile> : null).catch(() => null)
  return cache
}
function useMarkets() {
  const [data, setData] = useState<MarketFile | null | undefined>(undefined)
  useEffect(() => { let alive = true; loadMarkets().then(d => { if (alive) setData(d) }); return () => { alive = false } }, [])
  return data
}

const fmtPrice = (a: MarketAsset, v: number) => a.id === 'eurusd' ? num(v, 4) : v >= 1000 ? num(v, 0) : num(v, 2)
const fmtDate = (d: string) => new Date(d + 'T12:00:00').toLocaleDateString('es-ES', { day: 'numeric', month: 'long' })
const signed = (v: number, d = 1) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${num(Math.abs(v), d)} %`

/** La tendencia se pinta por dirección (no por "bueno/malo"): verde sube, rojo baja, gris de lado. */
const trendColor = (t: number) => Math.abs(t) < 20 ? 'var(--text-3)' : t > 0 ? 'var(--green)' : 'var(--red)'
const trendIcon = (t: number) => Math.abs(t) < 20 ? '↔️' : t > 0 ? '📈' : '📉'

function TrendBar({ value }: { value: number }) {
  return (
    <div className="mt-bar" aria-hidden>
      <div className="mt-bar-mid" />
      <div style={{ position: 'absolute', top: 0, bottom: 0, borderRadius: 6, background: trendColor(value), left: value >= 0 ? '50%' : `${50 + value / 2}%`, width: `${Math.abs(value) / 2}%` }} />
    </div>
  )
}
function FillBar({ value, light }: { value: number; light: Light }) {
  return <div className="mt-bar" aria-hidden><div style={{ height: '100%', width: `${Math.max(3, value)}%`, background: COLOR[light], borderRadius: 6 }} /></div>
}

function Meters({ s }: { s: Stats }) {
  return (
    <div className="stack" style={{ gap: 10 }}>
      <div>
        <div className="row between small"><span>{trendIcon(s.trend)} <b>Tendencia:</b> {trendLabel(s.trend)}</span><b className="num">{num(Math.abs(s.trend), 0)} %</b></div>
        <TrendBar value={s.trend} />
        <div className="row between xs muted"><span>◀ Bajando</span><span>Subiendo ▶</span></div>
      </div>
      <div>
        <div className="row between small"><span>{DOT[lightOfMove(s.movePct)]} <b>Cuánto se mueve:</b> {moveLabel(s.movePct)}</span><b className="num">{num(s.movePct, 0)} %</b></div>
        <FillBar value={s.movePct} light={lightOfMove(s.movePct)} />
      </div>
      <div className="row between small"><span>{DOT[lightOfRisk(s.risk)]} <b>Riesgo para empezar:</b> {s.risk}</span><span className="xs muted">sube y baja un {num(s.vol20, 0)} % al año</span></div>
    </div>
  )
}

function Lights({ checks }: { checks: { ok: boolean }[] }) {
  const ok = checks.filter(c => c.ok).length
  return <span className="mt-lights" title="Semáforo para principiantes">{checks.map((c, i) => <span key={i}>{c.ok ? '✅' : '⛔'}</span>)} <b>{ok} de {checks.length}</b></span>
}

export function MarketsTodayPage() {
  usePageContext({ section: 'Mercados hoy' })
  const data = useMarkets()
  const slot = useStore(s => s.profile.program?.timeSlot ?? 'tarde')
  const items = useMemo(() => data?.assets.map(a => ({ a, s: statsOf(a) })) ?? [], [data])

  return (
    <div>
      <PageHead eyebrow="Practicar" title="Mercados hoy">
        Cómo están los mercados, explicado de un vistazo. Datos reales al cierre del día: no son en tiempo real ni una recomendación de compra o venta.
      </PageHead>
      {data === undefined && <div className="card">Cargando datos…</div>}
      {data === null && <div className="callout warn"><p>Los datos de mercado todavía no están disponibles. Se descargan solos cada día; vuelve a mirar en un rato.</p></div>}
      {data && <>
        <div className="callout mb small"><p style={{ margin: 0 }}><b>Cómo leer las tarjetas:</b> la barra de <b>tendencia</b> dice hacia dónde ha ido el precio en los últimos 3 meses y con qué claridad. <b>Cuánto se mueve</b> compara el movimiento de hoy con el de todo el año. El <b>semáforo</b> (✅ ⛔) son 4 comprobaciones prudentes para alguien que empieza. Toca una tarjeta para verla en detalle.</p></div>
        <div className="mt-grid">
          {items.map(({ a, s }) => {
            const checks = beginnerChecks(s, { openInMySlot: openInSlot(a.kind, a.id, slot) })
            return (
              <a key={a.id} className="card mt-card" href={href(`/mercados-hoy/${a.id}`)}>
                <div className="row between" style={{ alignItems: 'flex-start' }}>
                  <div><div className="mt-emoji">{EMOJI[a.id] ?? '📈'}</div><h3 style={{ margin: '4px 0 0' }}>{a.name}</h3><div className="xs muted">{a.unit}</div></div>
                  <div style={{ textAlign: 'right' }}>
                    <div className="num" style={{ fontSize: '1.4rem', fontWeight: 700 }}>{fmtPrice(a, s.last)}</div>
                    <div className={'num ' + (s.ch1d >= 0 ? 'pos' : 'neg')} style={{ fontWeight: 700 }}>{s.ch1d >= 0 ? '▲' : '▼'} {signed(s.ch1d, 2)} <span className="xs muted">hoy</span></div>
                  </div>
                </div>
                <Meters s={s} />
                <div className="row between" style={{ alignItems: 'center' }}>
                  <span className="small">Para empezar: <Lights checks={checks} /></span>
                  <span className="small" style={{ color: 'var(--green)' }}>Ver más <Icon name="chevron" /></span>
                </div>
              </a>
            )
          })}
        </div>
        <p className="xs muted mt-s">Última actualización: {new Date(data.updatedAt).toLocaleString('es-ES', { dateStyle: 'long', timeStyle: 'short' })}. Fuentes: {[...new Set(data.assets.map(a => a.source))].join('; ')}. Uso educativo.</p>
        <HowToStart />
      </>}
    </div>
  )
}

export function MarketDetailPage({ id }: { id: string }) {
  const data = useMarkets()
  const a = data?.assets.find(x => x.id === id)
  usePageContext({ section: 'Mercados hoy', detail: a?.name })
  const slot = useStore(s => s.profile.program?.timeSlot ?? 'tarde')
  const capital = useStore(s => s.account.initialCapital)
  const riskPlan = useStore(s => s.psychology.plan.riskPerTradePct)
  const [range, setRange] = useState<63 | 126 | 250>(126)
  const [risk, setRisk] = useState(riskPlan || 1)
  const s = useMemo(() => a ? statsOf(a) : null, [a])
  if (data === undefined) return <div className="card">Cargando datos…</div>
  if (!a || !s) return <div><a className="small" href={href('/mercados-hoy')}>← Mercados hoy</a><div className="callout warn mt-s"><p>No hay datos de este mercado ahora mismo.</p></div></div>
  const all = toCandles(a)
  const ma50 = sma(all.map(k => k.c), 50)
  const view = all.slice(-range)
  const checks = beginnerChecks(s, { openInMySlot: openInSlot(a.kind, a.id, slot) })
  const stopDist = 2 * s.atrAbs
  const riskEur = capital * risk / 100
  const units = stopDist > 0 ? riskEur / stopDist : 0
  const ask = () => openAskClaude([
    `Soy principiante y estoy aprendiendo trading con una cuenta de práctica. Explícame de forma sencilla cómo está ${a.name} con estos datos reales de cierre diario (${fmtDate(s.date)}):`,
    `- Precio: ${fmtPrice(a, s.last)} (${a.unit}). Cambio: hoy ${signed(s.ch1d, 2)}, semana ${signed(s.ch1w)}, mes ${signed(s.ch1m)}${s.ch1y !== null ? `, año ${signed(s.ch1y)}` : ''}.`,
    `- Tendencia de 3 meses (ratio de eficiencia, −100 a 100): ${num(s.trend, 0)} → ${trendLabel(s.trend)}. ${s.aboveSma200 === null ? '' : s.aboveSma200 ? 'Por encima' : 'Por debajo'} de su media de 200 sesiones.`,
    `- Movimiento diario (ATR 14): ${fmtPrice(a, s.atrAbs)}; percentil ${num(s.movePct, 0)} del último año. Volatilidad anualizada 20 días: ${num(s.vol20, 0)} %.`,
    `- Distancia al máximo de 1 año: ${signed(s.fromHigh)}.`,
    'Quiero entender qué significan estos datos, qué riesgos tiene y qué debería vigilar si lo practico en mi cuenta de práctica. No me digas si comprar o vender: ayúdame a pensarlo yo con mi plan.',
  ].join('\n'))

  return (
    <div>
      <a className="small" href={href('/mercados-hoy')}>← Mercados hoy</a>
      <PageHead eyebrow={`${EMOJI[a.id] ?? ''} ${a.note}`} title={a.name}
        actions={<button className="btn primary" onClick={ask}><Icon name="ai" /> Analízalo con Claude</button>}>
        Cierre del {fmtDate(s.date)}: <b className="num">{fmtPrice(a, s.last)}</b> {a.unit}.{a.stale ? ' (Hoy no se pudo actualizar; se muestran los últimos datos disponibles.)' : ''}
      </PageHead>

      <div className="card mb" style={{ background: 'linear-gradient(120deg, var(--card-2), var(--card))' }}>
        <div className="eyebrow">En pocas palabras</div>
        <p style={{ fontSize: '1.08rem', margin: '4px 0 0' }}>{plainSummary(a, s)}</p>
      </div>

      <div className="mt-chips mb">
        {([['Hoy', s.ch1d], ['1 semana', s.ch1w], ['1 mes', s.ch1m], ['1 año', s.ch1y]] as const).map(([l, v]) => v === null ? null : (
          <div key={l} className="card mt-chip"><div className="xs muted">{l}</div><b className={'num ' + (v >= 0 ? 'pos' : 'neg')} style={{ fontSize: '1.3rem' }}>{v >= 0 ? '▲' : '▼'} {signed(v)}</b></div>
        ))}
      </div>

      <div className="grid g2">
        <div className="card stack">
          <h3 style={{ margin: 0 }}>Los medidores</h3>
          <Meters s={s} />
          <p className="xs muted" style={{ margin: 0 }}>Tendencia: ratio de eficiencia de los últimos 3 meses (100 % = sube en línea recta; 0 % = va de lado). Movimiento: ATR de 14 días comparado con el último año.</p>
        </div>
        <div className="card stack">
          <div className="row between"><h3 style={{ margin: 0 }}>Semáforo para empezar</h3><Lights checks={checks} /></div>
          {checks.map(c => <div key={c.label} className="small"><b>{c.ok ? '✅' : '⛔'} {c.label}.</b> <span className="muted">{c.why}</span></div>)}
          <p className="xs muted" style={{ margin: 0 }}>No es una recomendación: son comprobaciones prudentes para practicar. Tu plan manda.</p>
        </div>
      </div>

      <div className="card mt">
        <div className="card-head"><h3>Gráfico de velas diarias</h3>
          <div className="row">{([[63, '3 meses'], [126, '6 meses'], [250, '1 año']] as const).map(([n, l]) => <button key={n} className="chip" aria-pressed={range === n} onClick={() => setRange(n)}>{l}</button>)}</div>
        </div>
        <CandleChart candles={view} lines={[{ name: 'Media de 50 sesiones', values: ma50.slice(-range), color: 'var(--amber)' }]} height={300} ariaLabel={`Velas diarias de ${a.name}`} format={v => fmtPrice(a, v)} />
        <p className="xs muted"><span style={{ color: 'var(--amber)' }}>━</span> Media de 50 sesiones: la dirección general sin el ruido diario.</p>
      </div>

      <div className="card mt stack">
        <h3 style={{ margin: 0 }}>Si lo practicas en tu cuenta de práctica</h3>
        <p className="small" style={{ margin: 0 }}>Con tu cuenta de {eur(capital, 0)} y el stop a 2 veces su movimiento diario normal ({fmtPrice(a, stopDist)}), así quedaría el tamaño para arriesgar siempre lo mismo:</p>
        <label className="field" style={{ maxWidth: 360 }}>Riesgo por operación: <b className="num">{num(risk, 2)} %</b> ({eur(riskEur, 0)})<input type="range" min={0.25} max={2} step={0.25} value={risk} onChange={e => setRisk(Number(e.target.value))} /></label>
        <div className="grid g3">
          <div><div className="xs muted">Distancia del stop</div><b className="num">{fmtPrice(a, stopDist)}</b></div>
          <div><div className="xs muted">Cantidad</div><b className="num" style={{ fontSize: '1.2rem' }}>{num(units, units < 10 ? 3 : 1)}</b> <span className="xs muted">unidades</span></div>
          <div><div className="xs muted">Dinero que se mueve</div><b className="num">{eur(units * s.last, 0)}</b></div>
        </div>
        <p className="xs muted" style={{ margin: 0 }}>Cálculo orientativo: no incluye costes, divisa ni tamaños mínimos del bróker. Para hacerlo con detalle, usa las <a href={href('/calculadoras')}>calculadoras</a>.</p>
      </div>
      <p className="xs muted mt-s">Fuente: {a.source}. Datos de cierre diario, uso educativo.</p>
    </div>
  )
}

function HowToStart() {
  const steps = [
    { t: 'Aprende lo básico', d: 'Termina al menos los niveles 1 y 2 de la academia: riesgo, órdenes y mercados.', to: '/academia' },
    { t: 'Elige uno o dos mercados', d: 'Mira aquí cuáles tienen el semáforo más verde y encajan con tu horario.', to: '/mercados-hoy' },
    { t: 'Escribe tu plan', d: 'Reglas de entrada, stop, salida y riesgo (lección «Tu plan en una página»).', to: '/academia/leccion/ava-plan' },
    { t: 'Practica y apunta', d: 'Opera en la cuenta de práctica y apunta cada operación en el diario.', to: '/diario' },
    { t: 'Revisa con datos', d: 'Tras muchas operaciones, mira si cumples tu plan y si tu media es positiva.', to: '/academia/leccion/ava-dinero-real' },
  ]
  return (
    <div className="card mt">
      <h2 style={{ marginTop: 0 }}>¿Cómo empiezo?</h2>
      <ol className="mt-steps">
        {steps.map((s, i) => (
          <li key={i}><a href={href(s.to)}><span className="guide-num">{i + 1}</span><span><b>{s.t}.</b> <span className="muted">{s.d}</span></span></a></li>
        ))}
      </ol>
      <p className="xs muted" style={{ margin: 0 }}>Nadie sabe qué hará el mercado mañana. Por eso empezamos practicando, con poco riesgo y con un plan.</p>
    </div>
  )
}

/** Resumen pequeño para el inicio: 4 mercados con el cambio de hoy y la dirección. */
export function MarketsMini() {
  const data = useMarkets()
  const pick = ['oro', 'ibex', 'sp500', 'bitcoin']
  const items = data ? pick.map(id => data.assets.find(a => a.id === id)).filter((a): a is MarketAsset => !!a).map(a => ({ a, s: statsOf(a) })) : []
  return (
    <div className="card">
      <div className="card-head"><h3>Mercados hoy</h3><a className="small" href={href('/mercados-hoy')}>Ver todos</a></div>
      {data === undefined && <p className="small muted">Cargando…</p>}
      {data === null && <p className="small muted">Los datos se descargan solos cada día; todavía no están disponibles.</p>}
      {items.length > 0 && <div className="stack" style={{ gap: 8 }}>
        {items.map(({ a, s }) => (
          <a key={a.id} className="row between" href={href(`/mercados-hoy/${a.id}`)} style={{ color: 'inherit', textDecoration: 'none' }}>
            <span>{EMOJI[a.id]} <b>{a.name}</b> <span className="xs muted">{trendIcon(s.trend)} {trendLabel(s.trend).toLowerCase()}</span></span>
            <b className={'num ' + (s.ch1d >= 0 ? 'pos' : 'neg')}>{s.ch1d >= 0 ? '▲' : '▼'} {signed(s.ch1d, 2)}</b>
          </a>
        ))}
        <p className="xs muted" style={{ margin: 0 }}>Cierre diario real. Describe lo que ha pasado, no lo que pasará.</p>
      </div>}
    </div>
  )
}
