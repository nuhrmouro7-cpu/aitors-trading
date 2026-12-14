import { describe, expect, it } from 'vitest'
import { LESSONS, QUESTION_BANK, ROUTE, UNITS } from './academy'
import { GLOSSARY, getTerm } from './glossary'
import { probLosingStreak } from '../lib/risk'

describe('contenido académico', () => {
  it('ids únicos de lecciones y preguntas', () => {
    expect(new Set(LESSONS.map(l => l.id)).size).toBe(LESSONS.length)
    expect(new Set(QUESTION_BANK.map(q => q.id)).size).toBe(QUESTION_BANK.length)
    expect(new Set(GLOSSARY.map(t => t.id)).size).toBe(GLOSSARY.length)
  })
  it('todas las lecciones tienen las partes obligatorias', () => {
    for (const l of LESSONS) {
      expect(l.objective, l.id).toBeTruthy()
      expect(l.simple.length, l.id).toBeGreaterThan(0)
      expect(l.technical.length, l.id).toBeGreaterThan(0)
      expect(l.mistakes.length, l.id).toBeGreaterThan(0)
      expect(l.summary.length, l.id).toBeGreaterThan(0)
      expect(l.questions.length, l.id).toBeGreaterThanOrEqual(3)
      expect(l.sources.length, l.id).toBeGreaterThan(0)
    }
  })
  it('cada lección tiene un ejercicio práctico', () => {
    for (const l of LESSONS) expect(l.exercise, l.id).toBeTruthy()
  })
  it('los términos de glosario referenciados existen', () => {
    for (const l of LESSONS) for (const g of l.glossary) expect(getTerm(g), `${l.id} → ${g}`).toBeDefined()
  })
  it('las preguntas están bien formadas', () => {
    for (const q of QUESTION_BANK) {
      if (q.type === 'mc') {
        expect(q.options && q.options.length >= 2, q.id).toBe(true)
        expect(typeof q.answer === 'number' && q.answer >= 0 && q.answer < q.options!.length, q.id).toBe(true)
      }
      if (q.type === 'tf') expect(typeof q.answer, q.id).toBe('boolean')
      if (q.type === 'num') expect(typeof q.answer, q.id).toBe('number')
      if (q.type === 'open') expect(q.model, q.id).toBeTruthy()
      expect(q.explanation, q.id).toBeTruthy()
    }
  })
  it('la ruta incluye cada lección una vez, empieza por la lección 0 e intercala la psicología', () => {
    expect(ROUTE[0]).toBe('ini-palabras-basicas')
    expect([...ROUTE].sort()).toEqual(LESSONS.map(l => l.id).sort())
    const isPsy = (id: string) => LESSONS.find(l => l.id === id)!.module === 'psicologia'
    for (let i = 1; i < ROUTE.length; i++) expect(isPsy(ROUTE[i]) && isPsy(ROUTE[i - 1]), ROUTE[i]).toBe(false)
    for (const u of UNITS) expect(u.lessons.some(isPsy), u.title).toBe(true)
  })
  it('las cifras citadas en las lecciones son correctas', () => {
    // psi-revenge-rachas: "alrededor del 80 %" de racha ≥ 5 en 100 con 50 %
    expect(probLosingStreak(0.5, 5, 100)).toBeGreaterThan(0.79)
    expect(probLosingStreak(0.5, 5, 100)).toBeLessThan(0.83)
    // psi-decision-resultado: P(exactamente 6 de 10 con p=0,6) ≈ 25 %
    const c = 210 * 0.6 ** 6 * 0.4 ** 4
    expect(c).toBeCloseTo(0.2508, 3)
    // riesgo-por-operacion: 0,9^10 ≈ 35 %
    expect(0.9 ** 10).toBeCloseTo(0.3487, 3)
  })
})
