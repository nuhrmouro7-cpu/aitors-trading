import { atr, sma, type Candle } from './indicators'

/**
 * Medidores de "Mercados hoy". Describen lo que ya ha pasado con datos de cierre diario;
 * no predicen ni recomiendan comprar o vender.
 */

export type Kind = 'materia' | 'indice' | 'divisa' | 'cripto'
export interface MarketAsset {
  id: string; name: string; kind: Kind; unit: string; note: string; source: string; stale?: boolean
  candles: [string, number, number, number, number, number][] // fecha, apertura, máximo, mínimo, cierre, volumen
}
export interface MarketFile { updatedAt: string; assets: MarketAsset[] }

export const toCandles = (a: MarketAsset): Candle[] => a.candles.map(([, o, h, l, c, v]) => ({ o, h, l, c, v }))

const pct = (a: number, b: number) => (a / b - 1) * 100

export interface Stats {
  last: number; date: string
  ch1d: number; ch1w: number; ch1m: number; ch1y: number | null
  /** −100 a 100: dirección y limpieza del movimiento de los últimos 3 meses (ratio de eficiencia de Kaufman). */
  trend: number
  aboveSma200: boolean | null
  /** 0 a 100: en qué percentil está hoy el movimiento diario (ATR %) respecto al último año. */
  movePct: number
  /** Volatilidad anualizada de los últimos 20 días, en %. */
  vol20: number
  risk: 'bajo' | 'medio' | 'alto'
  fromHigh: number // % por debajo del máximo de 1 año
  atrAbs: number
}

/** Ratio de eficiencia: |cambio neto| ÷ suma de cambios absolutos (0 = ruido, 1 = línea recta). */
export function efficiency(closes: number[], n: number): number {
  if (closes.length <= n) return 0
  const seg = closes.slice(-n - 1)
  const net = seg[seg.length - 1] - seg[0]
  let path = 0
  for (let i = 1; i < seg.length; i++) path += Math.abs(seg[i] - seg[i - 1])
  return path === 0 ? 0 : net / path
}

export function percentileRank(values: number[], v: number): number {
  const xs = values.filter(Number.isFinite)
  if (!xs.length) return 50
  return xs.filter(x => x <= v).length / xs.length * 100
}

export function statsOf(a: MarketAsset): Stats {
  const k = toCandles(a)
  const c = k.map(x => x.c)
  const n = c.length
  const back = (d: number) => c[Math.max(0, n - 1 - d)]
  const er = efficiency(c, 63)
  const trend = Math.max(-100, Math.min(100, er / 0.5 * 100))
  const s200 = sma(c, 200)
  const a14 = atr(k, 14)
  const atrPct = a14.map((v, i) => v / c[i] * 100)
  const lastYear = atrPct.slice(-250)
  const movePct = percentileRank(lastYear, atrPct[n - 1])
  const rets = c.slice(-21).map((v, i, arr) => i ? Math.log(v / arr[i - 1]) : NaN).filter(Number.isFinite)
  const mean = rets.reduce((x, y) => x + y, 0) / (rets.length || 1)
  const sd = Math.sqrt(rets.reduce((x, y) => x + (y - mean) ** 2, 0) / Math.max(1, rets.length - 1))
  const vol20 = sd * Math.sqrt(a.kind === 'cripto' ? 365 : 252) * 100
  const risk = vol20 < 15 ? 'bajo' : vol20 < 30 ? 'medio' : 'alto'
  const hi = Math.max(...c.slice(-250))
  return {
    last: c[n - 1], date: a.candles[n - 1][0],
    ch1d: pct(c[n - 1], back(1)), ch1w: pct(c[n - 1], back(5)), ch1m: pct(c[n - 1], back(21)), ch1y: n > 250 ? pct(c[n - 1], back(250)) : null,
    trend, aboveSma200: Number.isFinite(s200[n - 1]) ? c[n - 1] > s200[n - 1] : null,
    movePct, vol20, risk, fromHigh: pct(c[n - 1], hi), atrAbs: a14[n - 1],
  }
}

export function trendLabel(t: number): string {
  const a = Math.abs(t)
  if (a < 20) return 'Sin dirección clara (de lado)'
  const dir = t > 0 ? 'subiendo' : 'bajando'
  return a >= 60 ? `${t > 0 ? 'Subiendo' : 'Bajando'} con fuerza` : a >= 35 ? `${t > 0 ? 'Subiendo' : 'Bajando'} de forma clara` : `Algo ${dir}, con muchos vaivenes`
}

export function moveLabel(p: number): string {
  return p >= 85 ? 'Mucho más movido de lo normal' : p >= 65 ? 'Más movido de lo normal' : p <= 20 ? 'Más tranquilo de lo normal' : 'Movimiento normal'
}

export type Light = 'verde' | 'ambar' | 'rojo'
export const lightOfTrend = (t: number): Light => Math.abs(t) >= 35 ? 'verde' : Math.abs(t) >= 20 ? 'ambar' : 'rojo'
export const lightOfMove = (p: number): Light => p >= 85 ? 'rojo' : p >= 65 ? 'ambar' : 'verde'
export const lightOfRisk = (r: Stats['risk']): Light => r === 'bajo' ? 'verde' : r === 'medio' ? 'ambar' : 'rojo'

/** Semáforo para principiantes: comprobaciones sencillas y prudentes, no una recomendación. */
export function beginnerChecks(s: Stats, opts: { openInMySlot: boolean }): { label: string; ok: boolean; why: string }[] {
  return [
    { label: 'Tiene una dirección clara', ok: Math.abs(s.trend) >= 35, why: Math.abs(s.trend) >= 35 ? 'Es más fácil aplicar un plan cuando el precio va claramente hacia un lado.' : 'Va de lado o con muchos vaivenes: es más fácil equivocarse.' },
    { label: 'Se mueve lo normal, sin sustos', ok: s.movePct < 85, why: s.movePct < 85 ? 'Su movimiento diario está dentro de lo habitual del último año.' : 'Hoy se mueve mucho más de lo normal: los stops saltan con más facilidad.' },
    { label: 'Riesgo apto para empezar', ok: s.risk !== 'alto', why: s.risk !== 'alto' ? 'Sus subidas y bajadas no son extremas.' : 'Sube y baja mucho: si lo practicas, con un tamaño muy pequeño.' },
    { label: 'Está abierto en tu horario de estudio', ok: opts.openInMySlot, why: opts.openInMySlot ? 'Lo puedes seguir en tu horario.' : 'En tu horario suele estar cerrado o con poca actividad.' },
  ]
}

/** ¿Suele estar abierto en esa franja (hora peninsular)? Aproximación educativa. */
export function openInSlot(kind: Kind, id: string, slot: string): boolean {
  // Cripto, divisas y futuros de materias primas cotizan casi todo el día entre semana.
  if (kind !== 'indice') return true
  const us = id === 'sp500' || id === 'nasdaq'
  if (slot === 'mañana') return !us
  if (slot === 'mediodía') return !us
  if (slot === 'tarde') return true
  return us // noche: hasta las 22:00, solo EE. UU.
}

export function plainSummary(a: MarketAsset, s: Stats): string {
  const dir = Math.abs(s.trend) < 20 ? `${a.name} lleva tres meses sin una dirección clara, moviéndose de lado.` : `${a.name} lleva tres meses ${s.trend > 0 ? 'subiendo' : 'bajando'}${Math.abs(s.trend) >= 60 ? ' con fuerza' : ''}.`
  const m = s.movePct >= 85 ? ' Ahora mismo se está moviendo mucho más de lo normal, así que cualquier operación de práctica debería ser pequeña y con el stop más lejos.' : s.movePct >= 65 ? ' Se está moviendo algo más de lo normal.' : s.movePct <= 20 ? ' Ahora está más tranquilo de lo normal.' : ' Su movimiento diario está dentro de lo habitual.'
  const hi = s.fromHigh > -3 ? ' Está cerca de su máximo del último año.' : s.fromHigh < -20 ? ` Está un ${Math.round(-s.fromHigh)} % por debajo de su máximo del último año.` : ''
  return dir + m + hi + ' Nada de esto dice qué hará mañana.'
}
