import { rng } from './risk'

/**
 * Indicadores con sus definiciones canónicas, para los ejercicios del Nivel 3.
 * - SMA: media aritmética de los últimos n cierres.
 * - RSI y ATR: suavizado de Wilder (1978), con la primera media simple.
 * Devuelven NaN mientras no hay datos suficientes.
 */

export interface Candle { o: number; h: number; l: number; c: number; v: number }

export function sma(values: number[], n: number): number[] {
  const out: number[] = []
  let sum = 0
  for (let i = 0; i < values.length; i++) {
    sum += values[i]
    if (i >= n) sum -= values[i - n]
    out.push(i >= n - 1 ? sum / n : NaN)
  }
  return out
}

export function rsi(closes: number[], n = 14): number[] {
  const out: number[] = closes.map(() => NaN)
  if (closes.length <= n) return out
  let gain = 0, loss = 0
  for (let i = 1; i <= n; i++) { const d = closes[i] - closes[i - 1]; if (d > 0) gain += d; else loss -= d }
  gain /= n; loss /= n
  const val = () => loss === 0 ? 100 : 100 - 100 / (1 + gain / loss)
  out[n] = val()
  for (let i = n + 1; i < closes.length; i++) {
    const d = closes[i] - closes[i - 1]
    gain = (gain * (n - 1) + Math.max(d, 0)) / n
    loss = (loss * (n - 1) + Math.max(-d, 0)) / n
    out[i] = val()
  }
  return out
}

export function trueRange(c: Candle[]): number[] {
  return c.map((k, i) => i === 0 ? k.h - k.l : Math.max(k.h - k.l, Math.abs(k.h - c[i - 1].c), Math.abs(k.l - c[i - 1].c)))
}

export function atr(c: Candle[], n = 14): number[] {
  const tr = trueRange(c)
  const out: number[] = c.map(() => NaN)
  if (c.length < n) return out
  let a = tr.slice(0, n).reduce((x, y) => x + y, 0) / n
  out[n - 1] = a
  for (let i = n; i < c.length; i++) { a = (a * (n - 1) + tr[i]) / n; out[i] = a }
  return out
}

/** Precios de práctica (paseo aleatorio con tendencia opcional). Reproducibles con la semilla. */
export function practiceCandles(seed: number, count: number, opts: { start?: number; drift?: number; vol?: number } = {}): Candle[] {
  const r = rng(seed)
  const gauss = () => { let s = 0; for (let k = 0; k < 6; k++) s += r(); return (s - 3) / Math.sqrt(0.5) }
  const out: Candle[] = []
  let price = opts.start ?? 100
  const drift = opts.drift ?? 0, vol = opts.vol ?? 0.012
  for (let i = 0; i < count; i++) {
    const o = price
    const c = Math.max(1, o * (1 + drift + vol * gauss()))
    const h = Math.max(o, c) * (1 + Math.abs(vol * 0.5 * gauss()))
    const l = Math.min(o, c) * (1 - Math.abs(vol * 0.5 * gauss()))
    out.push({ o, h, l, c, v: Math.round(1000 * (0.6 + r() + Math.abs(c - o) / o / vol * 0.4)) })
    price = c
  }
  return out
}

/** Agrupa velas de n en n (por ejemplo, de 1 hora a 1 día). */
export function aggregate(c: Candle[], n: number): Candle[] {
  const out: Candle[] = []
  for (let i = 0; i + n <= c.length; i += n) {
    const g = c.slice(i, i + n)
    out.push({ o: g[0].o, c: g[g.length - 1].c, h: Math.max(...g.map(k => k.h)), l: Math.min(...g.map(k => k.l)), v: g.reduce((a, k) => a + k.v, 0) })
  }
  return out
}
