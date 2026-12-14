import { describe, expect, it } from 'vitest'
import { aggregate, atr, practiceCandles, rsi, sma, trueRange } from './indicators'

describe('indicadores', () => {
  it('SMA', () => {
    const s = sma([1, 2, 3, 4, 5], 3)
    expect(s[1]).toBeNaN()
    expect(s.slice(2)).toEqual([2, 3, 4])
  })
  it('RSI: 100 si solo sube, 0 si solo baja, ~50 alternando', () => {
    expect(rsi([1, 2, 3, 4, 5, 6], 3)[5]).toBe(100)
    expect(rsi([6, 5, 4, 3, 2, 1], 3)[5]).toBeCloseTo(0)
    const alt = Array.from({ length: 60 }, (_, i) => 100 + (i % 2))
    expect(rsi(alt, 14)[59]).toBeGreaterThan(40)
    expect(rsi(alt, 14)[59]).toBeLessThan(60)
  })
  it('rango verdadero incluye los huecos (gaps)', () => {
    const tr = trueRange([{ o: 10, h: 11, l: 9, c: 10, v: 1 }, { o: 14, h: 15, l: 13.5, c: 14, v: 1 }])
    expect(tr).toEqual([2, 5])
    const a = atr(Array.from({ length: 20 }, () => ({ o: 10, h: 11, l: 9, c: 10, v: 1 })), 14)
    expect(a[13]).toBe(2); expect(a[19]).toBe(2)
  })
  it('precios de práctica reproducibles y agregación', () => {
    const a = practiceCandles(7, 48), b = practiceCandles(7, 48)
    expect(a).toEqual(b)
    for (const k of a) { expect(k.h).toBeGreaterThanOrEqual(Math.max(k.o, k.c)); expect(k.l).toBeLessThanOrEqual(Math.min(k.o, k.c)) }
    const d = aggregate(a, 24)
    expect(d).toHaveLength(2)
    expect(d[0].o).toBe(a[0].o); expect(d[0].c).toBe(a[23].c)
  })
})
