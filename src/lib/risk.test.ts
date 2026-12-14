import { describe, expect, it } from 'vitest'
import {
  positionSize, riskReward, breakevenWinRate, lossStreakCurve, recoveryNeeded, probLosingStreak,
  expectancy, monteCarloRuin, leverageMargin, analyticRuin, pipValue, exposure, costImpact,
} from './risk'

describe('positionSize', () => {
  it('caso de libro: 10.000 €, 1 %, entrada 100, stop 98 → 50 acciones', () => {
    const r = positionSize({ capital: 10000, riskPct: 1, entry: 100, stop: 98, pointValue: 1, lotStep: 1 })
    if ('error' in r) throw new Error(r.error)
    expect(r.riskAmount).toBe(100)
    expect(r.units).toBe(50)
    expect(r.actualRisk).toBe(100)
    expect(r.notional).toBe(5000)
    expect(r.leverage).toBeCloseTo(0.5)
  })
  it('redondea hacia abajo para no superar el riesgo', () => {
    const r = positionSize({ capital: 10000, riskPct: 1, entry: 100, stop: 97, pointValue: 1, lotStep: 1 })
    if ('error' in r) throw new Error(r.error)
    expect(r.units).toBe(33)
    expect(r.actualRisk).toBeLessThanOrEqual(100)
  })
  it('rechaza stop igual a la entrada', () => {
    expect('error' in positionSize({ capital: 1000, riskPct: 1, entry: 10, stop: 10, pointValue: 1 })).toBe(true)
  })
})

describe('riskReward', () => {
  it('compra 100/95/110 → RR 2 y acierto mínimo 33,3 %', () => {
    const r = riskReward({ entry: 100, stop: 95, target: 110 })
    if ('error' in r) throw new Error(r.error)
    expect(r.rr).toBe(2)
    expect(r.breakevenWinRate).toBeCloseTo(1 / 3)
    expect(r.side).toBe('long')
  })
  it('venta coherente', () => {
    const r = riskReward({ entry: 100, stop: 105, target: 90 })
    if ('error' in r) throw new Error(r.error)
    expect(r.side).toBe('short')
  })
  it('detecta objetivo incoherente', () => {
    expect('error' in riskReward({ entry: 100, stop: 95, target: 90 })).toBe(true)
  })
  it('los costes empeoran el ratio', () => {
    const r = riskReward({ entry: 100, stop: 95, target: 110, costPerUnit: 0.5 })
    if ('error' in r) throw new Error(r.error)
    expect(r.rrNet).toBeCloseTo(9.5 / 5.5)
  })
})

describe('fórmulas básicas', () => {
  it('break-even', () => expect(breakevenWinRate(1)).toBe(0.5))
  it('10 pérdidas al 1 % dejan 9.043,82 €', () => {
    const c = lossStreakCurve(10000, 1, 10)
    expect(c).toHaveLength(11)
    expect(c[10]).toBeCloseTo(9043.82, 2)
  })
  it('recuperar un 50 % exige +100 %', () => {
    expect(recoveryNeeded(0.5)).toBe(1)
    expect(recoveryNeeded(0.2)).toBeCloseTo(0.25)
    expect(recoveryNeeded(1)).toBe(Infinity)
  })
  it('esperanza: 40 % × 2R − 60 % × 1R = 0,2R', () => {
    expect(expectancy({ winRate: 0.4, avgWinR: 2, avgLossR: 1 })).toBeCloseTo(0.2)
  })
  it('valor del pip EURUSD: 1 lote estándar = 10 USD por pip', () => {
    expect(pipValue(1, 100000, 0.0001, 1)).toBeCloseTo(10)
  })
  it('exposición agrupada', () => {
    const e = exposure([{ name: 'A', riskPct: 1, group: 'USD' }, { name: 'B', riskPct: 1, group: 'USD' }, { name: 'C', riskPct: 0.5, group: 'Oro' }])
    expect(e.total).toBe(2.5)
    expect(e.groups[0]).toEqual({ group: 'USD', risk: 2 })
  })
  it('impacto de costes', () => {
    const c = costImpact(0.2, 0.05, 0.05, 20)
    expect(c.net).toBeCloseTo(0.1)
    expect(c.monthlyR).toBeCloseTo(2)
  })
})

describe('probLosingStreak', () => {
  it('casos triviales', () => {
    expect(probLosingStreak(0.5, 1, 1)).toBeCloseTo(0.5)
    expect(probLosingStreak(0.5, 2, 2)).toBeCloseTo(0.25)
    expect(probLosingStreak(0.5, 3, 2)).toBe(0)
  })
  it('coincide con enumeración exhaustiva (n = 10)', () => {
    const n = 10, k = 3, w = 0.4
    let exact = 0
    for (let m = 0; m < 1 << n; m++) {
      let p = 1, cur = 0, hit = false
      for (let t = 0; t < n; t++) {
        const loss = (m >> t) & 1
        p *= loss ? 1 - w : w
        cur = loss ? cur + 1 : 0
        if (cur >= k) hit = true
      }
      if (hit) exact += p
    }
    expect(probLosingStreak(w, k, n)).toBeCloseTo(exact, 10)
  })
})

describe('monteCarloRuin', () => {
  it('es reproducible con la misma semilla', () => {
    const a = monteCarloRuin({ winRate: 0.45, payoff: 2, riskPct: 1, maxDD: 0.3, trades: 200, paths: 500, seed: 7 })
    const b = monteCarloRuin({ winRate: 0.45, payoff: 2, riskPct: 1, maxDD: 0.3, trades: 200, paths: 500, seed: 7 })
    expect(a.probLossFromStart).toBe(b.probLossFromStart)
    expect(a.samplePaths).toHaveLength(20)
  })
  it('más riesgo por operación ⇒ más probabilidad de ruina', () => {
    const lo = monteCarloRuin({ winRate: 0.45, payoff: 1.5, riskPct: 1, maxDD: 0.3, trades: 300, paths: 2000 })
    const hi = monteCarloRuin({ winRate: 0.45, payoff: 1.5, riskPct: 5, maxDD: 0.3, trades: 300, paths: 2000 })
    expect(hi.probLossFromStart).toBeGreaterThan(lo.probLossFromStart)
  })
  it('esperanza negativa ⇒ ruina analítica = 1', () => {
    expect(analyticRuin(0.3, 1, 2, 0.3)).toBe(1)
  })
})

describe('leverageMargin', () => {
  it('10.000 € de nominal a 1:30 → margen 333,33 €', () => {
    const r = leverageMargin({ capital: 1000, notional: 10000, leverage: 30 })
    if ('error' in r) throw new Error(r.error)
    expect(r.margin).toBeCloseTo(333.333, 2)
    expect(r.movePctToLoseCapital).toBeCloseTo(0.1)
    expect(r.lossPer1Pct).toBe(100)
  })
  it('margen superior al capital → error', () => {
    expect('error' in leverageMargin({ capital: 100, notional: 10000, leverage: 2 })).toBe(true)
  })
})
