import type { AppState, KpiId, WidgetId } from './types'

export const DEFAULT_CAPITAL = 10_000

export const ALL_WIDGETS: { id: WidgetId; label: string }[] = [
  { id: 'kpis', label: 'Tarjetas de resumen' },
  { id: 'next-lesson', label: 'Próxima lección recomendada' },
  { id: 'equity', label: 'Evolución del capital virtual' },
  { id: 'academic', label: 'Progreso académico' },
  { id: 'discipline', label: 'Resumen de disciplina' },
  { id: 'goals', label: 'Objetivos diarios y semanales' },
  { id: 'quick', label: 'Accesos rápidos' },
  { id: 'trades', label: 'Últimas operaciones simuladas' },
  { id: 'favorites', label: 'Mis favoritos' },
  { id: 'markets', label: 'Resumen de mercados' },
  { id: 'events', label: 'Próximos eventos y noticias' },
  { id: 'research', label: 'Últimas investigaciones' },
]

export const ALL_KPIS: { id: KpiId; label: string }[] = [
  { id: 'capital', label: 'Capital virtual disponible' },
  { id: 'initial', label: 'Capital inicial' },
  { id: 'balance', label: 'Balance' },
  { id: 'equity', label: 'Patrimonio virtual' },
  { id: 'pnl', label: 'Beneficio/pérdida simulado' },
  { id: 'return', label: 'Rentabilidad simulada' },
  { id: 'open', label: 'Operaciones abiertas' },
  { id: 'closed', label: 'Operaciones cerradas' },
  { id: 'progress', label: 'Progreso académico' },
  { id: 'lessons', label: 'Lecciones completadas' },
  { id: 'exams', label: 'Exámenes realizados' },
  { id: 'strategies', label: 'Estrategias guardadas' },
  { id: 'research', label: 'Investigaciones activas' },
]

export const DEFAULT_CHECKLIST = [
  'He hecho el chequeo emocional y estoy en condiciones de operar.',
  'La operación encaja en una estrategia escrita de mi plan.',
  'Sé exactamente dónde está mi stop y por qué ahí se invalida la idea.',
  'El riesgo de la operación no supera el % máximo de mi plan.',
  'He calculado el tamaño de posición con la calculadora, no a ojo.',
  'He comprobado si hay noticias o eventos importantes próximos.',
  'No estoy intentando recuperar una pérdida anterior.',
]

export function createDefaultState(now = new Date()): AppState {
  const iso = now.toISOString()
  return {
    version: 1,
    profile: { name: 'Aitor', createdAt: iso, bio: '' },
    settings: {
      theme: 'dark',
      widgets: ALL_WIDGETS.map(w => ({ id: w.id, visible: true })),
      kpis: ['capital', 'pnl', 'progress', 'closed'],
    },
    account: { initialCapital: DEFAULT_CAPITAL, createdAt: iso, trades: [] },
    academy: { completed: {}, quiz: {}, studySeconds: {} },
    exams: [],
    cards: {},
    journal: [],
    notes: [],
    folders: ['General', 'Lecciones', 'Psicología', 'Estrategias', 'Análisis de activos'],
    goals: [],
    psychology: {
      checkins: [],
      impulses: [],
      plan: {
        maxTradesPerDay: 3,
        maxLossPerDayR: 2,
        stopAfterLosses: 2,
        riskPerTradePct: 1,
        sessions: '',
        rules: [],
      },
      checklist: [...DEFAULT_CHECKLIST],
      checklistRuns: [],
      scenarios: {},
    },
    favorites: [],
  }
}
