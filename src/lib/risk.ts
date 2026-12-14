// Motor de cálculo de riesgo. Fórmulas documentadas y cubiertas por tests (risk.test.ts).
// Coherente con risk-management-pro (scripts/position_sizing.py y risk_of_ruin.py).

export interface PositionSizeInput {
  capital: number
  riskPct: number // 1 = 1 %
  entry: number
  stop: number
  pointValue: number // € por unidad de precio y por unidad de posición (acciones = 1)
  lotStep?: number // tamaño mínimo negociable (p. ej. 0,01 lotes, 1 acción)
}

export interface PositionSizeResult {
  riskAmount: number
  stopDistance: number
  riskPerUnit: number
  units: number
  actualRisk: number
  notional: number
  leverage: number
}

export function positionSize(i: PositionSizeInput): PositionSizeResult | { error: string } {
  if (!(i.capital > 0)) return { error: 'El capital debe ser mayor que 0.' }
  if (!(i.riskPct > 0) || i.riskPct > 100) return { error: 'El riesgo debe estar entre 0 y 100 %.' }
  if (!(i.entry > 0) || !(i.stop > 0)) return { error: 'Entrada y stop deben ser precios positivos.' }
  if (i.entry === i.stop) return { error: 'El stop no puede estar en el mismo precio que la entrada.' }
  if (!(i.pointValue > 0)) return { error: 'El valor por punto debe ser mayor que 0.' }
  const riskAmount = i.capital * i.riskPct / 100
  const stopDistance = Math.abs(i.entry - i.stop)
  const riskPerUnit = stopDistance * i.pointValue
  const step = i.lotStep && i.lotStep > 0 ? i.lotStep : 0
  const raw = riskAmount / riskPerUnit
  // Redondeo SIEMPRE hacia abajo: nunca arriesgar más de lo planificado.
  const units = step ? Math.floor(raw / step + 1e-9) * step : raw
  const actualRisk = units * riskPerUnit
  const notional = units * i.entry * i.pointValue
  return { riskAmount, stopDistance, riskPerUnit, units, actualRisk, notional, leverage: notional / i.capital }
}

export interface RRInput { entry: number; stop: number; target: number; costPerUnit?: number }
export interface RRResult { risk: number; reward: number; rr: number; rrNet: number; breakevenWinRate: number; breakevenWinRateNet: number; side: 'long' | 'short' }

export function riskReward(i: RRInput): RRResult | { error: string } {
  const { entry, stop, target } = i
  const cost = Math.max(0, i.costPerUnit ?? 0)
  if (![entry, stop, target].every(v => v > 0)) return { error: 'Introduce precios positivos.' }
  const long = stop < entry
  if (long && !(target > entry)) return { error: 'En una compra (stop por debajo) el objetivo debe estar por encima de la entrada.' }
  if (!long && !(target < entry)) return { error: 'En una venta (stop por encima) el objetivo debe estar por debajo de la entrada.' }
  if (stop === entry) return { error: 'El stop no puede coincidir con la entrada.' }
  const risk = Math.abs(entry - stop)
  const reward = Math.abs(target - entry)
  const rr = reward / risk
  const rrNet = (reward - cost) / (risk + cost)
  return {
    risk, reward, rr, rrNet,
    breakevenWinRate: breakevenWinRate(rr),
    breakevenWinRateNet: rrNet > 0 ? breakevenWinRate(rrNet) : 1,
    side: long ? 'long' : 'short',
  }
}

/** Tasa de acierto mínima para no perder con un ratio beneficio/riesgo dado: 1 / (1 + RR). */
export function breakevenWinRate(rr: number): number {
  return 1 / (1 + rr)
}

/** Capital tras n pérdidas seguidas arriesgando un % fijo del capital actual. */
export function lossStreakCurve(capital: number, riskPct: number, n: number): number[] {
  const out = [capital]
  let c = capital
  for (let k = 0; k < n; k++) { c = c * (1 - riskPct / 100); out.push(c) }
  return out
}

/** Ganancia necesaria para recuperar una pérdida (fracciones): d / (1 − d). */
export function recoveryNeeded(drawdown: number): number {
  if (drawdown >= 1) return Infinity
  if (drawdown <= 0) return 0
  return drawdown / (1 - drawdown)
}

/**
 * Probabilidad EXACTA de sufrir al menos una racha de k o más pérdidas seguidas en n operaciones
 * independientes con probabilidad de pérdida q = 1 − winRate. Programación dinámica sobre la
 * longitud de la racha actual.
 */
export function probLosingStreak(winRate: number, k: number, n: number): number {
  if (k <= 0) return 1
  if (k > n) return 0
  const q = 1 - winRate
  // dist[j] = P(racha actual = j y aún no se ha alcanzado k)
  let dist = new Array(k).fill(0)
  dist[0] = 1
  let hit = 0
  for (let t = 0; t < n; t++) {
    const next = new Array(k).fill(0)
    for (let j = 0; j < k; j++) {
      const p = dist[j]
      if (!p) continue
      next[0] += p * winRate
      if (j + 1 >= k) hit += p * q
      else next[j + 1] += p * q
    }
    dist = next
  }
  return hit
}

/** Racha de pérdidas "esperable" (mediana aproximada) en n operaciones: la k con P ≈ 50 %. */
export function typicalLosingStreak(winRate: number, n: number): number {
  let k = 1
  while (k <= n && probLosingStreak(winRate, k, n) >= 0.5) k++
  return k - 1
}

export interface ExpectancyInput { winRate: number; avgWinR: number; avgLossR: number; costR?: number }
/** Esperanza en R por operación: p·G − (1−p)·P − costes. */
export function expectancy(i: ExpectancyInput): number {
  return i.winRate * i.avgWinR - (1 - i.winRate) * Math.abs(i.avgLossR) - (i.costR ?? 0)
}

/** Generador pseudoaleatorio reproducible (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export interface RuinInput {
  winRate: number
  payoff: number // ganancia media / pérdida media (en R)
  riskPct: number // % del capital actual arriesgado por operación
  maxDD: number // fracción, p. ej. 0.3 = perder el 30 % desde el capital inicial
  trades: number
  paths?: number
  seed?: number
}

export interface RuinResult {
  probLossFromStart: number
  probDDFromPeak: number
  medianFinalMultiple: number
  p5FinalMultiple: number
  p95FinalMultiple: number
  medianMaxStreak: number
  p95MaxStreak: number
  analytic: number
  samplePaths: number[][] // 20 trayectorias para dibujar (múltiplo del capital)
  paths: number
}

function quantile(sorted: number[], q: number): number {
  if (!sorted.length) return NaN
  const pos = (sorted.length - 1) * q
  const lo = Math.floor(pos), hi = Math.ceil(pos)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (pos - lo)
}

/** Aproximación de difusión del log-capital (igual que analytic_ruin del skill). */
export function analyticRuin(winRate: number, payoff: number, riskPct: number, maxDD: number): number {
  const r = riskPct / 100
  const up = Math.log(1 + r * payoff), dn = Math.log(1 - r)
  const mu = winRate * up + (1 - winRate) * dn
  const v = winRate * up * up + (1 - winRate) * dn * dn - mu * mu
  if (mu <= 0) return 1
  const L = -Math.log(1 - maxDD)
  return Math.min(1, Math.exp(-2 * mu * L / v))
}

export function monteCarloRuin(i: RuinInput): RuinResult {
  const paths = i.paths ?? 5000
  const rand = rng(i.seed ?? 42)
  const r = i.riskPct / 100
  const finals: number[] = []
  const streaks: number[] = []
  const samples: number[][] = []
  let lossStart = 0, ddPeak = 0
  for (let p = 0; p < paths; p++) {
    let eq = 1, peak = 1, minEq = 1, maxDDp = 0, cur = 0, maxS = 0
    const keep = p < 20
    const path = keep ? [1] : []
    for (let t = 0; t < i.trades; t++) {
      const win = rand() < i.winRate
      eq *= win ? 1 + r * i.payoff : 1 - r
      if (win) cur = 0; else { cur++; if (cur > maxS) maxS = cur }
      if (eq > peak) peak = eq
      if (eq < minEq) minEq = eq
      const dd = 1 - eq / peak
      if (dd > maxDDp) maxDDp = dd
      if (keep) path.push(eq)
    }
    if (1 - minEq >= i.maxDD) lossStart++
    if (maxDDp >= i.maxDD) ddPeak++
    finals.push(eq)
    streaks.push(maxS)
    if (keep) samples.push(path)
  }
  finals.sort((a, b) => a - b)
  streaks.sort((a, b) => a - b)
  return {
    probLossFromStart: lossStart / paths,
    probDDFromPeak: ddPeak / paths,
    medianFinalMultiple: quantile(finals, 0.5),
    p5FinalMultiple: quantile(finals, 0.05),
    p95FinalMultiple: quantile(finals, 0.95),
    medianMaxStreak: quantile(streaks, 0.5),
    p95MaxStreak: quantile(streaks, 0.95),
    analytic: analyticRuin(i.winRate, i.payoff, i.riskPct, i.maxDD),
    samplePaths: samples,
    paths,
  }
}

export interface LeverageInput { capital: number; notional: number; leverage: number; closeOutLevel?: number }
export interface LeverageResult {
  margin: number
  effectiveLeverage: number
  movePctToLoseCapital: number // movimiento adverso que se lleva TODO el capital
  movePctToCloseOut: number // movimiento adverso hasta el cierre por margen (regla ESMA 50 %)
  lossPer1Pct: number
}

/**
 * Margen y apalancamiento. Supone que en la cuenta solo está esta posición.
 * closeOutLevel: el bróker cierra cuando patrimonio ≤ nivel × margen (50 % en CFD minoristas UE, ESMA 2018).
 */
export function leverageMargin(i: LeverageInput): LeverageResult | { error: string } {
  if (!(i.capital > 0) || !(i.notional > 0) || !(i.leverage >= 1)) return { error: 'Capital y nominal deben ser positivos y el apalancamiento ≥ 1.' }
  const margin = i.notional / i.leverage
  if (margin > i.capital) return { error: 'El margen necesario supera el capital: el bróker no permitiría abrir esta posición.' }
  const lvl = i.closeOutLevel ?? 0.5
  const lossPer1Pct = i.notional * 0.01
  return {
    margin,
    effectiveLeverage: i.notional / i.capital,
    movePctToLoseCapital: i.capital / i.notional,
    movePctToCloseOut: (i.capital - lvl * margin) / i.notional,
    lossPer1Pct,
  }
}

/** Esperanza neta tras costes y deslizamiento expresados en R. */
export function costImpact(grossExpectancyR: number, costPerTradeR: number, slippageR: number, tradesPerMonth: number) {
  const net = grossExpectancyR - costPerTradeR - slippageR
  return { net, monthlyR: net * tradesPerMonth, costShare: grossExpectancyR > 0 ? (costPerTradeR + slippageR) / grossExpectancyR : Infinity }
}

export interface ExposurePosition { name: string; riskPct: number; group: string }
/** Riesgo acumulado: suma de riesgos y agrupación por factor común (p. ej. "USD", "tecnológicas"). */
export function exposure(positions: ExposurePosition[]) {
  const total = positions.reduce((a, p) => a + Math.max(0, p.riskPct), 0)
  const byGroup = new Map<string, number>()
  for (const p of positions) byGroup.set(p.group || 'Sin grupo', (byGroup.get(p.group || 'Sin grupo') ?? 0) + Math.max(0, p.riskPct))
  const groups = [...byGroup.entries()].map(([group, risk]) => ({ group, risk })).sort((a, b) => b.risk - a.risk)
  return { total, groups, maxGroup: groups[0]?.risk ?? 0 }
}

/** Valor de un pip en la divisa de la cuenta para Forex. quoteToAccount: precio de la divisa cotizada en € (1 si es EUR). */
export function pipValue(lots: number, contractSize: number, pipSize: number, quoteToAccount: number): number {
  return lots * contractSize * pipSize * quoteToAccount
}
