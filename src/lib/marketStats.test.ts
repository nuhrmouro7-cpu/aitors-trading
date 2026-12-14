import { describe, expect, it } from 'vitest'
import { beginnerChecks, efficiency, percentileRank, statsOf, trendLabel, type MarketAsset } from './marketStats'

function asset(closes: number[], kind: MarketAsset['kind'] = 'indice'): MarketAsset {
  return { id: 'x', name: 'Prueba', kind, unit: '', note: '', source: '', candles: closes.map((c, i) => [`2026-01-${String(i % 28 + 1).padStart(2, '0')}`, c, c * 1.01, c * 0.99, c, 0]) }
}

describe('medidores de Mercados hoy', () => {
  it('ratio de eficiencia: 1 en línea recta, ~0 en zigzag', () => {
    expect(efficiency(Array.from({ length: 70 }, (_, i) => 100 + i), 63)).toBeCloseTo(1)
    expect(Math.abs(efficiency(Array.from({ length: 70 }, (_, i) => 100 + (i % 2)), 63))).toBeLessThan(0.05)
    expect(efficiency(Array.from({ length: 70 }, (_, i) => 200 - i), 63)).toBeCloseTo(-1)
  })
  it('percentil', () => {
    expect(percentileRank([1, 2, 3, 4], 4)).toBe(100)
    expect(percentileRank([1, 2, 3, 4], 2)).toBe(50)
  })
  it('tendencia y etiquetas', () => {
    const up = statsOf(asset(Array.from({ length: 300 }, (_, i) => 100 * Math.pow(1.002, i))))
    expect(up.trend).toBe(100)
    expect(up.aboveSma200).toBe(true)
    expect(trendLabel(up.trend)).toBe('Subiendo con fuerza')
    expect(up.ch1y).not.toBeNull()
    const flat = statsOf(asset(Array.from({ length: 300 }, (_, i) => 100 + (i % 2))))
    expect(trendLabel(flat.trend)).toMatch(/de lado/)
  })
  it('el semáforo tiene 4 comprobaciones y no habla de comprar', () => {
    const s = statsOf(asset(Array.from({ length: 300 }, (_, i) => 100 * Math.pow(1.002, i))))
    const ch = beginnerChecks(s, { openInMySlot: true })
    expect(ch).toHaveLength(4)
    expect(JSON.stringify(ch)).not.toMatch(/compra|vende|recomend/i)
  })
})
