import type { Lesson, Module, Question } from './types'
import { PSYCH_LESSONS } from './lessons-psych'
import { RISK_LESSONS } from './lessons-risk'
import { FUND_LESSONS } from './lessons-fund'
import { INTRO_LESSONS } from './lessons-intro'
import { MARKET_LESSONS } from './lessons-markets'
import { TECH_LESSONS } from './lessons-tecnico'
import { FUNDAMENTAL_LESSONS } from './lessons-fundamental'
import { FINAL_LESSONS } from './lessons-final'

// Bloques por materia. El orden de estudio lo marca UNITS (más abajo).
export const MODULES: Module[] = [
  { id: 'inicio', title: 'Empieza aquí', level: 'Lección 0', priority: 0, status: 'disponible', description: 'Diez minutos para conocer las palabras básicas que vas a oír durante todo el curso.' },
  { id: 'psicologia', title: 'Psicología y disciplina', level: 'Prioridad 1', priority: 1, status: 'disponible', description: 'La base de todo: decisiones bajo incertidumbre, sesgos, rachas y un plan de disciplina medible.' },
  { id: 'riesgo', title: 'Gestión de riesgos', level: 'Prioridad 2', priority: 2, status: 'disponible', description: 'Riesgo por operación, tamaño de posición, ratio beneficio/riesgo, drawdown y esperanza matemática.' },
  { id: 'fundamentos', title: 'Nivel 1 · Fundamentos del trading', level: 'Nivel 1', priority: 3, status: 'disponible', description: 'Qué es el trading, cómo funcionan los mercados, órdenes, costes, apalancamiento y unidades.' },
  { id: 'mercados', title: 'Nivel 2 · Los mercados por dentro', level: 'Nivel 2', priority: 4, status: 'disponible', description: 'Acciones, índices, ETF, divisas, materias primas y cripto: qué son, cuándo abren, cómo se relacionan y qué reglas protegen al pequeño inversor.' },
  { id: 'tecnico', title: 'Nivel 3 · Leer gráficos', level: 'Nivel 3', priority: 5, status: 'disponible', description: 'Velas, temporalidades, tendencias, soportes y resistencias, rupturas, volumen e indicadores (medias, RSI, MACD, ATR, Bollinger), siempre con lo que dice la evidencia.' },
  { id: 'fundamental', title: 'Nivel 4 · Economía y noticias', level: 'Nivel 4', priority: 6, status: 'disponible', description: 'Inflación, tipos de interés y bancos centrales, ciclo económico, resultados de empresas, calendario económico y sentimiento del mercado.' },
  { id: 'cuantitativo', title: 'Nivel 5 · Pensar con datos', level: 'Nivel 5', priority: 7, status: 'disponible', description: 'Probabilidad a largo plazo, tamaño de muestra y cómo probar una idea con el pasado sin engañarte (sobreajuste).' },
  { id: 'avanzado', title: 'Nivel 6 · Tu propio plan', level: 'Nivel 6', priority: 8, status: 'disponible', description: 'Crear una estrategia con reglas claras, escribir tu plan, revisar tu diario y saber cuándo y cómo pasar a dinero real.' },
]

export const LESSONS: Lesson[] = [...INTRO_LESSONS, ...PSYCH_LESSONS, ...RISK_LESSONS, ...FUND_LESSONS, ...MARKET_LESSONS, ...TECH_LESSONS, ...FUNDAMENTAL_LESSONS, ...FINAL_LESSONS]

const byId = new Map(LESSONS.map(l => [l.id, l]))
export function getLesson(id: string): Lesson | undefined { return byId.get(id) }

export function lessonsOf(moduleId: string): Lesson[] { return LESSONS.filter(l => l.module === moduleId) }

export function moduleOf(id: string): Module | undefined { return MODULES.find(m => m.id === id) }

/**
 * Ruta del curso por temas. La psicología va intercalada: cada lección de psicología
 * aparece justo después del contenido con el que se relaciona (decisión del usuario, 14-dic-2026).
 */
export interface Unit { id: string; level: number; title: string; goal: string; lessons: string[] }
export const UNITS: Unit[] = [
  { id: 't1', level: 1, title: 'Empezar con buen pie', goal: 'Saber de qué va esto y con qué mentalidad empezar.', lessons: ['ini-palabras-basicas', 'que-es-trading', 'psi-decision-resultado'] },
  { id: 't2', level: 1, title: 'Cómo funciona el mercado', goal: 'Quién compra, quién vende, qué se negocia y con quién.', lessons: ['mercados-oferta-demanda', 'activos-derivados', 'broker-regulacion', 'psi-expectativas'] },
  { id: 't3', level: 1, title: 'Lo que cuesta operar', goal: 'Los costes que no se ven y por qué operar mucho sale caro.', lessons: ['bid-ask-spread', 'comisiones-deslizamiento', 'pips-ticks-lotes', 'psi-fomo-overtrading'] },
  { id: 't4', level: 1, title: 'Entrar y salir de una operación', goal: 'Comprar, vender, tipos de órdenes y dónde salir.', lessons: ['largos-cortos', 'tipos-ordenes', 'stop-take-profit', 'psi-aversion-perdidas'] },
  { id: 't5', level: 1, title: 'El riesgo, lo primero', goal: 'Cuánto arriesgar y cómo calcular el tamaño de cada operación.', lessons: ['riesgo-por-operacion', 'tamano-posicion', 'apalancamiento-margen', 'volatilidad-capitalizacion', 'psi-sesgos'] },
  { id: 't6', level: 1, title: 'Pensar en probabilidades', goal: 'Rachas, recuperación y qué hace que una forma de operar funcione.', lessons: ['ratio-beneficio-riesgo', 'drawdown-recuperacion', 'psi-revenge-rachas', 'esperanza-matematica', 'psi-plan-disciplina'] },
  { id: 't7', level: 2, title: 'Qué se puede operar', goal: 'Acciones, índices y ETF: lo que hay detrás de cada uno.', lessons: ['mer-acciones', 'mer-indices', 'mer-etf', 'psi-paciencia'] },
  { id: 't8', level: 2, title: 'Divisas, materias primas y cripto', goal: 'Los mercados que más se anuncian y sus riesgos propios.', lessons: ['mer-forex', 'mer-materias', 'mer-cripto', 'psi-incertidumbre'] },
  { id: 't9', level: 2, title: 'Cuándo y con qué operar', goal: 'Horarios, mercados que se mueven juntos y las reglas del apalancamiento.', lessons: ['mer-horarios', 'mer-correlaciones', 'mer-apalancados', 'psi-rutina'] },
  { id: 't10', level: 3, title: 'Leer un gráfico', goal: 'Velas, temporalidades y hacia dónde va el precio.', lessons: ['tec-velas', 'tec-temporalidades', 'tec-tendencias', 'psi-ver-patrones'] },
  { id: 't11', level: 3, title: 'Zonas y movimientos', goal: 'Suelos, techos, rupturas y cuánta gente hay detrás.', lessons: ['tec-soportes', 'tec-rupturas', 'tec-volumen', 'psi-miedo-entrar'] },
  { id: 't12', level: 3, title: 'Indicadores sin magia', goal: 'Medias, RSI, MACD y ATR: para qué sirven y para qué no.', lessons: ['tec-medias', 'tec-rsi-macd', 'tec-atr-bollinger', 'psi-menos-es-mas'] },
  { id: 't13', level: 4, title: 'La economía mueve los mercados', goal: 'Inflación, tipos de interés y en qué fase está la economía.', lessons: ['fun-inflacion', 'fun-tipos', 'fun-ciclo', 'psi-noticias'] },
  { id: 't14', level: 4, title: 'Empresas y noticias', goal: 'Resultados, días de datos importantes y el humor del mercado.', lessons: ['fun-resultados', 'fun-calendario', 'fun-sentimiento', 'psi-escenarios'] },
  { id: 't15', level: 5, title: 'Pensar con datos', goal: 'Probabilidad, muestras y cómo no engañarte con el pasado.', lessons: ['cua-probabilidad', 'cua-muestras', 'cua-sobreajuste', 'psi-largo-plazo'] },
  { id: 't16', level: 6, title: 'Tu propio plan', goal: 'Tu estrategia, tu plan, tu diario y el paso al dinero real.', lessons: ['ava-estrategia', 'ava-plan', 'ava-revision', 'ava-dinero-real', 'psi-proceso'] },
]

export const LEVEL_TITLES: Record<number, string> = { 1: 'Nivel 1 · Los fundamentos', 2: 'Nivel 2 · Los mercados por dentro', 3: 'Nivel 3 · Leer gráficos', 4: 'Nivel 4 · Economía y noticias', 5: 'Nivel 5 · Pensar con datos', 6: 'Nivel 6 · Tu propio plan' }

export const ROUTE: string[] = UNITS.flatMap(u => u.lessons)

export function unitOf(lessonId: string): { unit: Unit; index: number } | undefined {
  const index = UNITS.findIndex(u => u.lessons.includes(lessonId))
  return index >= 0 ? { unit: UNITS[index], index } : undefined
}

export function nextLesson(completed: Record<string, string>): Lesson | undefined {
  const id = ROUTE.find(id => !completed[id])
  return id ? byId.get(id) : undefined
}

export const AREA_LABEL: Record<string, string> = {
  inicio: 'Primeros pasos', psicologia: 'Psicología', riesgo: 'Gestión de riesgos', fundamentos: 'Fundamentos', mercados: 'Mercados', tecnico: 'Gráficos', fundamental: 'Economía', cuantitativo: 'Datos', avanzado: 'Tu plan',
}

/** Banco completo de preguntas con área y lección de origen. */
export const QUESTION_BANK: Question[] = LESSONS.flatMap(l => l.questions.map(q => ({ ...q, area: l.module, lesson: l.id })))

export const TOTAL_TOPICS = LESSONS.length + MODULES.reduce((a, m) => a + (m.pendingTopics?.length ?? 0), 0)
