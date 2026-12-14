import { describe, expect, it } from 'vitest'
import { balanceOf, closeTrade, resolveExit, sizeFor, validPlan, type DatedCandle } from './sim'
import type { SimTrade } from './types'

const k = (date: string, o: number, h: number, l: number, c: number): DatedCandle => ({ date, o, h, l, c, v: 0 })

describe('simulador', () => {
  it('calcula el tamaño para arriesgar lo decidido', () => {
    expect(sizeFor(100, 50, 48, 1)).toBeCloseTo(50)
    expect(sizeFor(100, 50, 48, 0.5)).toBeCloseTo(100)
    expect(sizeFor(100, 50, 50, 1)).toBe(0)
  })
  it('valida que el stop y el objetivo estén en su lado', () => {
    expect(validPlan('long', 100, 95, 110)).toBeNull()
    expect(validPlan('long', 100, 105, 110)).not.toBeNull()
    expect(validPlan('short', 100, 105, 90)).toBeNull()
    expect(validPlan('short', 100, 95, 90)).not.toBeNull()
  })
  it('resuelve stop, objetivo, huecos y el caso de ambos en la misma vela', () => {
    expect(resolveExit('long', 95, 110, [k('a', 100, 104, 96, 101), k('b', 101, 111, 99, 108)])).toEqual({ price: 110, date: 'b', reason: 'objetivo' })
    expect(resolveExit('long', 95, 110, [k('a', 100, 112, 94, 100)])?.reason).toBe('stop')
    expect(resolveExit('long', 95, 110, [k('a', 92, 93, 90, 91)])).toEqual({ price: 92, date: 'a', reason: 'stop' })
    expect(resolveExit('short', 105, 90, [k('a', 100, 101, 89, 95)])).toEqual({ price: 90, date: 'a', reason: 'objetivo' })
    expect(resolveExit('long', 95, 110, [k('a', 100, 104, 96, 101)])).toBeNull()
  })
  it('cierra con resultado neto y R', () => {
    const t: SimTrade = { id: 'x', symbol: 'Oro', side: 'long', qty: 50, entry: 50, stop: 48, target: 54, riskEur: 100, eurPerUnit: 1, fees: 2, openedAt: '' }
    const c = closeTrade(t, 48, 'd', 'stop')
    expect(c.pnl).toBeCloseTo(-102)
    expect(c.r).toBeCloseTo(-1.02)
    expect(balanceOf(10000, [c])).toBeCloseTo(9898)
  })
})
