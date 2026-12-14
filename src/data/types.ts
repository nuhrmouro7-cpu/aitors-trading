export type QType = 'mc' | 'tf' | 'num' | 'open'

export interface Question {
  id: string
  type: QType
  prompt: string
  options?: string[]
  /** mc: índice correcto · tf: true/false · num: valor · open: no aplica */
  answer?: number | boolean
  tolerance?: number // num: tolerancia absoluta
  unit?: string
  model?: string // open: respuesta modelo para autoevaluarse
  explanation: string
  difficulty: 1 | 2 | 3
  area: string
  lesson?: string
}

export interface Source { name: string; url?: string; note?: string }

export type ExerciseId =
  | 'spread' | 'leverage' | 'longshort' | 'position-size' | 'rr' | 'recovery'
  | 'streak' | 'expectancy' | 'decision-outcome' | 'pip' | 'costs'
  | 'first-trade' | 'classify-trading' | 'classify-expectations' | 'classify-assets' | 'classify-bias'
  | 'red-flags' | 'supply-demand' | 'orders' | 'volatility' | 'plan-builder'
  | 'classify-stock-news' | 'index-basket' | 'etf-costs' | 'classify-wait' | 'fx-pair' | 'classify-commodities'
  | 'classify-crypto-safety' | 'classify-fact-opinion' | 'session-clock' | 'correlation-risk' | 'esma-limits' | 'order-routine'
  | 'candle-builder' | 'timeframes' | 'trend-spot' | 'random-or-real' | 'sr-levels' | 'classify-breakout'
  | 'classify-volume' | 'classify-fear' | 'moving-average' | 'rsi-lab' | 'atr-stop' | 'classify-indicators'
  | 'inflation-calc' | 'classify-rates' | 'classify-cycle' | 'classify-news' | 'per-calc' | 'classify-calendar' | 'classify-sentiment' | 'scenario-builder'
  | 'coin-flips' | 'sample-size' | 'overfit-lab' | 'classify-judgment' | 'classify-rules' | 'plan-page' | 'journal-review' | 'ready-check' | 'future-letter'

export interface Lesson {
  id: string
  module: string
  title: string
  minutes: number
  objective: string
  simple: string[]
  technical: string[]
  example: { title: string; body: string[] }
  exercise?: ExerciseId
  caseStudy?: { title: string; body: string[] }
  mistakes: string[]
  summary: string[]
  glossary: string[]
  questions: Omit<Question, 'area' | 'lesson'>[]
  sources: Source[]
}

export interface Module {
  id: string
  title: string
  level: string
  priority: number
  description: string
  status: 'disponible' | 'pendiente'
  pendingTopics?: string[]
}
