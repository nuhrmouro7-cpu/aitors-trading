import type { Candle } from './indicators'
import type { SimTrade } from './types'

/**
 * Motor del simulador (cuenta de práctica). Funciones puras y probadas.
 * - El stop es obligatorio.
 * - Si en una misma vela se tocan el stop y el objetivo, se asume el stop (criterio prudente).
 * - Si el precio abre más allá del stop u objetivo (hueco), se sale al precio de apertura.
 */

export type Side = 'long' | 'short'
export interface DatedCandle extends Candle { date: string }

/** Coste aproximado de ida y vuelta (diferencial + comisión) como fracción del valor movido. */
export const COST_RATE: Record<string, number> = { indice: 0.0003, materia: 0.0005, divisa: 0.0002, cripto: 0.002 }

/** Euros por unidad de la moneda en que cotiza el activo. */
export function eurPerUnit(assetId: string, eurusd: number | undefined): number {
  if (assetId === 'ibex' || assetId === 'dax') return 1
  return eurusd && eurusd > 0 ? 1 / eurusd : 1
}

/** Cantidad para arriesgar exactamente riskEur si salta el stop (antes de costes). */
export function sizeFor(riskEur: number, entry: number, stop: number, eurPer: number): number {
  const dist = Math.abs(entry - stop) * eurPer
  return dist > 0 ? riskEur / dist : 0
}

export function validPlan(side: Side, entry: number, stop: number, target: number): string | null {
  if (!(stop > 0) || !(target > 0)) return 'Falta el stop o el objetivo.'
  if (side === 'long' && !(stop < entry && target > entry)) return 'Si compras, el stop va por debajo del precio y el objetivo por encima.'
  if (side === 'short' && !(stop > entry && target < entry)) return 'Si vendes, el stop va por encima del precio y el objetivo por debajo.'
  return null
}

/** Busca la primera vela que toca el stop o el objetivo. */
export function resolveExit(side: Side, stop: number, target: number, candles: DatedCandle[]): { price: number; date: string; reason: 'stop' | 'objetivo' } | null {
  for (const k of candles) {
    if (side === 'long') {
      if (k.o <= stop) return { price: k.o, date: k.date, reason: 'stop' }
      if (k.o >= target) return { price: k.o, date: k.date, reason: 'objetivo' }
      if (k.l <= stop) return { price: stop, date: k.date, reason: 'stop' }
      if (k.h >= target) return { price: target, date: k.date, reason: 'objetivo' }
    } else {
      if (k.o >= stop) return { price: k.o, date: k.date, reason: 'stop' }
      if (k.o <= target) return { price: k.o, date: k.date, reason: 'objetivo' }
      if (k.h >= stop) return { price: stop, date: k.date, reason: 'stop' }
      if (k.l <= target) return { price: target, date: k.date, reason: 'objetivo' }
    }
  }
  return null
}

/** Resultado en euros (sin costes) de mover qty unidades de entry a price. */
export function grossEur(side: Side, qty: number, entry: number, price: number, eurPer: number): number {
  return (side === 'long' ? price - entry : entry - price) * qty * eurPer
}

export function feesEur(kind: string, qty: number, entry: number, eurPer: number): number {
  return Math.abs(qty * entry * eurPer) * (COST_RATE[kind] ?? 0.0005)
}

/** Cierra la operación: devuelve una copia con salida, resultado neto y múltiplo de R. */
export function closeTrade(t: SimTrade, price: number, date: string, reason: 'stop' | 'objetivo' | 'manual'): SimTrade {
  const eurPer = t.eurPerUnit ?? 1
  const pnl = grossEur(t.side, t.qty, t.entry, price, eurPer) - t.fees
  return { ...t, exit: price, exitDate: date, closedAt: new Date().toISOString(), exitReason: reason, pnl, r: t.riskEur ? pnl / t.riskEur : undefined }
}

/** Saldo de la cuenta de práctica: capital inicial + resultados cerrados. */
export function balanceOf(initial: number, trades: SimTrade[]): number {
  return initial + trades.reduce((a, t) => a + (t.pnl ?? 0), 0)
}

/** Explicación sencilla del resultado, centrada en el proceso y no en el dinero. */
export function explainResult(t: SimTrade): string {
  const r = t.r ?? 0
  if (t.exitReason === 'stop') return 'Saltó el stop. Perdiste lo que habías decidido arriesgar, ni un euro más: eso es el plan funcionando. Una pérdida controlada no es un error.'
  if (t.exitReason === 'objetivo') return `Llegó al objetivo: ganaste unas ${r.toFixed(1).replace('.', ',')} veces lo que arriesgabas. Ojo: una operación buena no demuestra nada; lo que cuenta es la media de muchas.`
  if (r > 0) return 'La cerraste antes de tiempo con ganancia. Pregúntate si lo hiciste por tu plan o por miedo a perderla.'
  return 'La cerraste antes de tiempo con pérdida. Pregúntate si tu plan decía salir o si fue por nervios.'
}
