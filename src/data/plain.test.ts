import { describe, expect, it } from 'vitest'
import { annotate } from './plain'

describe('explicaciones entre paréntesis', () => {
  it('marca solo la primera aparición de cada concepto', () => {
    const seen = new Set<number>()
    const a = annotate('Pon el stop antes de entrar. El stop no se mueve.', seen)
    expect(a.filter(p => typeof p !== 'string')).toHaveLength(1)
    expect(annotate('Otra vez el stop.', seen).every(p => typeof p === 'string')).toBe(true)
  })
  it('prefiere la forma más larga', () => {
    const a = annotate('Usa un stop loss siempre.', new Set())
    expect(a.find(p => typeof p !== 'string')).toMatchObject({ text: 'stop loss' })
  })
  it('no explica si la frase ya lo define', () => {
    const a = annotate('El drawdown es cuánto ha caído tu cuenta.', new Set())
    expect(a.every(p => typeof p === 'string')).toBe(true)
  })
  it('no corta palabras', () => {
    const a = annotate('Un planeta no es un plan.', new Set())
    const marked = a.filter(p => typeof p !== 'string')
    expect(marked).toHaveLength(1)
    expect(marked[0]).toMatchObject({ text: 'plan' })
  })
})

describe('frases que ya definen el concepto', () => {
  it('no repite explicación tras "se llama" ni dentro de paréntesis', () => {
    expect(annotate('Esto se llama "ir corto".', new Set()).every(p => typeof p === 'string')).toBe(true)
    expect(annotate('El objetivo (take profit) es…', new Set()).every(p => typeof p === 'string')).toBe(true)
    expect(annotate('Verás "velas": cada barra…', new Set()).every(p => typeof p === 'string')).toBe(true)
  })
})
