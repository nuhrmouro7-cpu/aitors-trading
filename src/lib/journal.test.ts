import { describe, expect, it } from 'vitest'
import { stats, planViolations, rOf, toCSV } from './journal'
import { review, isDue } from './srs'
import type { JournalEntry } from './types'

let seq = 0
function e(result: number, risk = 100, extra: Partial<JournalEntry> = {}): JournalEntry {
  seq++
  return {
    id: String(seq), date: '2026-12-01', asset: 'DAX', market: 'Índices', timeframe: '5m', strategy: 'ruptura',
    side: 'long', hypothesis: '', entryReason: '', exitReason: '', result, risk, fees: 0, emotion: '',
    errors: [], followedPlan: true, reflection: '', learning: '', tags: [], images: [],
    createdAt: `2026-12-01T10:${String(seq).padStart(2, '0')}:00Z`, updatedAt: '', ...extra,
  }
}

describe('estadísticas del diario', () => {
  it('calcula R, acierto, esperanza y profit factor', () => {
    const s = stats([e(200), e(-100), e(-100), e(150)])
    expect(s.n).toBe(4)
    expect(s.winRate).toBe(0.5)
    expect(s.expectancyR).toBeCloseTo((2 - 1 - 1 + 1.5) / 4)
    expect(s.profitFactor).toBeCloseTo(350 / 200)
    expect(s.maxLossStreak).toBe(2)
    expect(s.maxDrawdownR).toBeCloseTo(2)
  })
  it('las comisiones restan del resultado', () => {
    expect(rOf(e(100, 100, { fees: 10 }))).toBeCloseTo(0.9)
  })
  it('sin riesgo registrado no hay R', () => {
    expect(rOf(e(100, 0))).toBeNull()
  })
  it('vacío no rompe', () => {
    expect(stats([]).n).toBe(0)
  })
})

describe('detector de incumplimientos', () => {
  it('detecta exceso de operaciones y seguir tras 2 pérdidas', () => {
    const v = planViolations([e(-100), e(-100), e(50), e(20)], { maxTradesPerDay: 3, maxLossPerDayR: 5, stopAfterLosses: 2, riskPerTradePct: 1, sessions: '', rules: [] })
    expect(v.map(x => x.rule)).toContain('Máximo de operaciones al día')
    expect(v.map(x => x.rule)).toContain('Parar tras pérdidas seguidas')
  })
  it('detecta pérdida máxima diaria', () => {
    const v = planViolations([e(-100), e(-150)], { maxTradesPerDay: 0, maxLossPerDayR: 2, stopAfterLosses: 0, riskPerTradePct: 1, sessions: '', rules: [] })
    expect(v.map(x => x.rule)).toEqual(['Pérdida máxima diaria'])
  })
})

describe('CSV', () => {
  it('escapa comas y comillas', () => {
    const csv = toCSV([e(10, 10, { reflection: 'hola, "mundo"' })])
    expect(csv.split('\n')[1]).toContain('"hola, ""mundo"""')
  })
})

describe('repetición espaciada', () => {
  it('sube de caja al acertar y vuelve a la 1 al fallar', () => {
    const t = new Date('2026-12-01T12:00:00')
    let c = review(undefined, 'good', t)
    expect(c.box).toBe(1)
    c = review(c, 'good', t)
    expect(c.box).toBe(2)
    expect(c.due).toBe('2026-12-04')
    c = review(c, 'again', t)
    expect(c.box).toBe(1)
    expect(c.lapses).toBe(1)
    expect(isDue(c, new Date('2026-12-02T12:00:00'))).toBe(true)
  })
})
