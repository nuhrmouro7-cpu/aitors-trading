import { describe, expect, it } from 'vitest'
import { BACK, BEHIND, FIRST, GENERAL, NEW_UNIT, PSYCHOLOGY, motivationFor } from './motivation'

const base = { lessonId: 'x', day: '2026-12-14', doneCount: 5, isFirstOfUnit: false, isPsychology: false }
const inPool = (s: string, pool: string[]) => pool.some(p => s.endsWith(p.slice(1)))

describe('frases de ánimo', () => {
  it('es estable el mismo día y cambia según el contexto', () => {
    expect(motivationFor(base)).toBe(motivationFor(base))
    expect(inPool(motivationFor({ ...base, doneCount: 0 }), FIRST)).toBe(true)
    expect(inPool(motivationFor({ ...base, daysSinceLast: 5 }), BACK)).toBe(true)
    expect(motivationFor({ ...base, isFirstOfUnit: true, unitNumber: 4 })).toMatch(/^Empiezas el tema 4\. /)
    expect(inPool(motivationFor({ ...base, isFirstOfUnit: true }), NEW_UNIT)).toBe(true)
    expect(inPool(motivationFor({ ...base, isPsychology: true }), PSYCHOLOGY)).toBe(true)
    expect(inPool(motivationFor({ ...base, behind: true }), BEHIND)).toBe(true)
    expect(inPool(motivationFor(base), GENERAL)).toBe(true)
  })
  it('no promete dinero ni resultados', () => {
    const all = [GENERAL, FIRST, NEW_UNIT, PSYCHOLOGY, BACK, BEHIND].flat().join(' ')
    expect(all).not.toMatch(/ganar|rentab|dinero|millon|rico/i)
  })
})
