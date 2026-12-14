import { describe, expect, it } from 'vitest'
import { fmtScore, grade10 } from './grade'

describe('nota sobre 10', () => {
  it('calcula la nota y la etiqueta', () => {
    expect(grade10(3, 3)).toMatchObject({ score: 10, label: 'Perfecto' })
    expect(grade10(2, 3)).toMatchObject({ score: 6.7, label: 'Bien' })
    expect(grade10(1, 2)).toMatchObject({ score: 5, label: 'Regular', passed: true })
    expect(grade10(1, 3)).toMatchObject({ score: 3.3, label: 'Mal', passed: false })
    expect(grade10(0, 3)).toMatchObject({ score: 0, label: 'Fatal' })
    expect(grade10(0, 0).score).toBe(0)
  })
  it('formatea con coma', () => {
    expect(fmtScore(7.5)).toBe('7,5')
    expect(fmtScore(10)).toBe('10')
  })
})
