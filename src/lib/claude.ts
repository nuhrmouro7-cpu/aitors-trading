import type { AppState } from './types'
import { academicProgress } from './selectors'
import { stats } from './journal'
import { num, pct } from './format'

// Integración GRATUITA con Claude: la plataforma prepara la petición con el contexto necesario
// y el usuario la pega en Claude (claude.ai). No se simula ninguna conexión.
// Arquitectura preparada para una integración directa futura: basta con sustituir `deliver`.

export const CLAUDE_URL = 'https://claude.ai/new'

/**
 * Abre Claude (con la cuenta que tenga el usuario) con la pregunta ya escrita.
 * El parámetro ?q= está documentado para la app de escritorio; en la web no lo está,
 * así que además se copia al portapapeles por si no aparece escrita.
 */
export function claudeLink(prompt: string): string {
  return `${CLAUDE_URL}?q=${encodeURIComponent(prompt.slice(0, 12000))}`
}

export interface AiMode { id: string; label: string; role: string; icon: string; examples: string[] }

export const AI_MODES: AiMode[] = [
  { id: 'profesor', label: 'Profesor particular', icon: 'cap', role: 'Actúa como profesor particular de trading. Explica desde cero, con analogías y ejemplos, comprueba que lo he entendido con 2 preguntas al final y adapta el nivel.', examples: ['Explícame qué es el RSI desde cero.', 'Genera un plan de estudio para las próximas 4 semanas.'] },
  { id: 'tutor', label: 'Tutor de conceptos', icon: 'help', role: 'Actúa como tutor contextual. Responde a la duda concreta sobre la sección en la que estoy, de forma breve y clara, y sugiere qué repasar.', examples: ['No entiendo la diferencia entre margen y riesgo.'] },
  { id: 'tecnico', label: 'Analista técnico', icon: 'candles', role: 'Actúa como analista técnico riguroso. Diferencia conceptos matemáticos verificables de interpretaciones subjetivas, define invalidaciones y no des señales de compra o venta.', examples: ['¿Cómo se calcula el ATR y para qué sirve?'] },
  { id: 'fundamental', label: 'Investigador fundamental', icon: 'globe', role: 'Actúa como investigador fundamental y macroeconómico. Cita fuentes oficiales verificables, distingue hechos, opiniones y estimaciones e indica incertidumbres.', examples: ['Explícame cómo afectan los tipos de interés a los bonos.'] },
  { id: 'investigador', label: 'Investigador cuantitativo', icon: 'flask', role: 'Actúa como investigador cuantitativo. No inventes probabilidades: propone una metodología reproducible (datos, condiciones, referencia base, tamaño de muestra, sesgos) y, si puedes ejecutar código, hazlo.', examples: ['Crea un experimento para estudiar qué pasa tras 5 velas bajistas seguidas.'] },
  { id: 'programador', label: 'Programador de indicadores', icon: 'code', role: 'Actúa como programador financiero (Python y Pine Script v5/v6). Código sin repintado ni look-ahead, comentado, con casos de prueba.', examples: ['Programa un indicador de ATR con bandas en Pine Script.'] },
  { id: 'evaluador', label: 'Evaluador de estrategias', icon: 'check', role: 'Actúa como evaluador crítico de estrategias. Traduce la idea a reglas objetivas y comprobables, detecta ambigüedades, sobreajuste y costes omitidos. No la des por rentable sin evidencia.', examples: ['Traduce a reglas esta estrategia que vi en un vídeo: …'] },
  { id: 'riesgo', label: 'Gestor educativo de riesgos', icon: 'shield', role: 'Actúa como gestor educativo de riesgos. Prioriza la conservación del capital, explica hipótesis y nunca sugieras aumentar el riesgo para recuperar pérdidas.', examples: ['Calcula el riesgo de esta operación simulada: …'] },
  { id: 'disciplina', label: 'Entrenador de disciplina', icon: 'brain', role: 'Actúa como entrenador de disciplina desde un enfoque educativo (no clínico). Ayuda a reflexionar sin juzgar y a convertir errores en reglas medibles. Si hay frustración tras pérdidas, sugiere parar.', examples: ['He roto mi plan dos veces esta semana, ayúdame a analizarlo.'] },
  { id: 'diario', label: 'Analista del diario', icon: 'journal', role: 'Actúa como analista de mi diario de trading. Usa solo los datos que te doy; si la muestra es pequeña, dilo y no inventes patrones.', examples: ['Revisa mis errores de este mes.'] },
  { id: 'backtesting', label: 'Asistente de backtesting', icon: 'rewind', role: 'Actúa como asistente de backtesting. Revisa sesgo de anticipación, costes, muestra, validación fuera de muestra y walk-forward.', examples: ['Evalúa este informe de backtesting: …'] },
  { id: 'mercados', label: 'Investigador de mercados', icon: 'compass', role: 'Actúa como investigador de mercados. Compara instrumentos con características verificables (horarios, costes, regulación, volatilidad) y no recomiendes compras.', examples: ['Compara Forex con acciones para alguien con 5 horas a la semana.'] },
]

const RULES = [
  'Reglas: responde en español de España; no des señales de compra o venta ni prometas rentabilidad;',
  'diferencia hechos, opiniones y estimaciones; no inventes datos, precios, noticias ni probabilidades;',
  'si falta información, dilo; cuestiona mis hipótesis si es necesario; recuerda que todo es educativo y con capital ficticio.',
].join(' ')

export interface ContextFlags { profile: boolean; progress: boolean; journal: boolean; plan: boolean }

export function contextBlock(s: AppState, flags: ContextFlags): string {
  const parts: string[] = []
  if (flags.profile) {
    const o = s.profile.onboarding
    parts.push(`Perfil: ${s.profile.name}. ${o ? `Nivel estimado: ${o.level}; experiencia ${o.experience}; ${o.hoursPerWeek} h/semana; objetivos: ${o.goals.join(', ') || 'no indicados'}.` : 'Aún no ha hecho la evaluación inicial.'}`)
  }
  if (flags.progress) {
    const p = academicProgress(s)
    parts.push(`Progreso: ${p.done}/${p.total} lecciones disponibles completadas (${p.byModule.map(m => `${m.title}: ${m.done}/${m.total}`).join('; ')}). Exámenes realizados: ${s.exams.length}.`)
  }
  if (flags.journal) {
    const st = stats(s.journal)
    parts.push(st.n
      ? `Diario: ${st.n} operaciones registradas; acierto ${pct(st.winRate)}; esperanza ${num(st.expectancyR)} R; drawdown máx. ${num(st.maxDrawdownR)} R; cumplimiento del plan ${pct(st.planRate)}. ${st.n < 20 ? 'Muestra pequeña: no es estadísticamente concluyente.' : ''}`
      : 'Diario: sin operaciones registradas.')
  }
  if (flags.plan) {
    const pl = s.psychology.plan
    parts.push(`Plan de disciplina: riesgo ${num(pl.riskPerTradePct, 1)} % por operación; máx. ${pl.maxTradesPerDay} operaciones/día; parar tras ${pl.stopAfterLosses} pérdidas seguidas o −${pl.maxLossPerDayR} R/día.${pl.rules.length ? ' Reglas propias: ' + pl.rules.join('; ') + '.' : ''}`)
  }
  return parts.join('\n')
}

export function buildPrompt(opts: { mode: AiMode; request: string; context?: string; section?: string; examLock?: boolean }): string {
  const lines = [
    `[Aitors Trading · ${opts.mode.label}]`,
    opts.mode.role,
    RULES,
  ]
  if (opts.examLock) lines.push('IMPORTANTE: estoy en un examen en modo evaluación. No me des la respuesta de ninguna pregunta; solo explica conceptos generales.')
  if (opts.section) lines.push(`Sección en la que estoy: ${opts.section}.`)
  if (opts.context?.trim()) lines.push('', 'Contexto autorizado:', opts.context.trim())
  lines.push('', 'Mi petición:', opts.request.trim() || '(escribe aquí tu pregunta)')
  return lines.join('\n')
}
