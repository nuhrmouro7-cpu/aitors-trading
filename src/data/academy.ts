import type { Lesson, Module, Question } from './types'
import { PSYCH_LESSONS } from './lessons-psych'
import { RISK_LESSONS } from './lessons-risk'
import { FUND_LESSONS } from './lessons-fund'
import { INTRO_LESSONS } from './lessons-intro'

// Bloques por materia. El orden de estudio lo marca UNITS (más abajo).
export const MODULES: Module[] = [
  { id: 'inicio', title: 'Empieza aquí', level: 'Lección 0', priority: 0, status: 'disponible', description: 'Diez minutos para conocer las palabras básicas que vas a oír durante todo el curso.' },
  { id: 'psicologia', title: 'Psicología y disciplina', level: 'Prioridad 1', priority: 1, status: 'disponible', description: 'La base de todo: decisiones bajo incertidumbre, sesgos, rachas y un plan de disciplina medible.' },
  { id: 'riesgo', title: 'Gestión de riesgos', level: 'Prioridad 2', priority: 2, status: 'disponible', description: 'Riesgo por operación, tamaño de posición, ratio beneficio/riesgo, drawdown y esperanza matemática.' },
  { id: 'fundamentos', title: 'Nivel 1 · Fundamentos del trading', level: 'Nivel 1', priority: 3, status: 'disponible', description: 'Qué es el trading, cómo funcionan los mercados, órdenes, costes, apalancamiento y unidades.' },
  { id: 'mercados', title: 'Nivel 2 · Comprensión de mercados', level: 'Nivel 2', priority: 4, status: 'pendiente', description: 'Instrumentos, horarios, correlaciones, costes y regulación por mercado.', pendingTopics: ['Acciones', 'Índices bursátiles', 'Forex', 'Criptomonedas', 'Materias primas', 'ETFs', 'Futuros', 'Opciones', 'CFDs', 'Bonos', 'Horarios y sesiones', 'Correlaciones', 'Liquidez por mercado', 'Costes operativos', 'Regulación y protección del inversor'] },
  { id: 'tecnico', title: 'Nivel 3 · Análisis técnico', level: 'Nivel 3', priority: 5, status: 'pendiente', description: 'Velas, estructura, indicadores con definiciones canónicas y metodologías interpretativas (con su nivel de evidencia).', pendingTopics: ['Velas japonesas y OHLC', 'Estructura del mercado', 'Tendencias y rangos', 'Soportes y resistencias', 'Rupturas y falsas rupturas', 'Pullbacks', 'Volumen', 'Medias móviles', 'RSI', 'MACD', 'ATR', 'VWAP', 'Bandas de Bollinger', 'Fibonacci', 'Patrones gráficos', 'Divergencias', 'Zonas de liquidez', 'Order blocks', 'Fair Value Gaps', 'Smart Money Concepts', 'ICT', 'Price Action', 'Wyckoff', 'Order Flow', 'Volume Profile', 'Análisis multitemporal'] },
  { id: 'fundamental', title: 'Nivel 4 · Análisis fundamental y macro', level: 'Nivel 4', priority: 6, status: 'pendiente', description: 'Inflación, tipos de interés, bancos centrales, ciclo económico y valoración de empresas.', pendingTopics: ['Inflación', 'Tipos de interés', 'Bancos centrales', 'Política monetaria y fiscal', 'PIB y desempleo', 'Resultados empresariales', 'Valoración y ratios', 'Noticias y eventos geopolíticos', 'Ciclos económicos', 'Sentimiento del mercado'] },
  { id: 'cuantitativo', title: 'Nivel 5 · Estadística y trading cuantitativo', level: 'Nivel 5', priority: 7, status: 'pendiente', description: 'Probabilidad, distribuciones, muestras, intervalos de confianza, sobreajuste y validación.', pendingTopics: ['Probabilidad y frecuencia histórica', 'Probabilidad condicional', 'Distribuciones', 'Varianza y desviación', 'Correlación y regresión', 'Tamaño de muestra e intervalos de confianza', 'Reversión a la media y momentum', 'Regímenes de mercado', 'Monte Carlo', 'Sobreajuste y sesgos', 'Validación fuera de muestra y walk-forward', 'Robustez y sensibilidad'] },
  { id: 'avanzado', title: 'Nivel 6 · Desarrollo avanzado', level: 'Nivel 6', priority: 8, status: 'pendiente', description: 'Planes de trading, sistemas cuantitativos, programación financiera y auditoría del rendimiento.', pendingTopics: ['Creación de estrategias propias', 'Planes de trading', 'Especialización', 'Gestión avanzada del riesgo', 'Sistemas cuantitativos', 'Programación financiera', 'Optimización responsable', 'Documentación y auditoría'] },
]

export const LESSONS: Lesson[] = [...INTRO_LESSONS, ...PSYCH_LESSONS, ...RISK_LESSONS, ...FUND_LESSONS]

const byId = new Map(LESSONS.map(l => [l.id, l]))
export function getLesson(id: string): Lesson | undefined { return byId.get(id) }

export function lessonsOf(moduleId: string): Lesson[] { return LESSONS.filter(l => l.module === moduleId) }

export function moduleOf(id: string): Module | undefined { return MODULES.find(m => m.id === id) }

/**
 * Ruta del curso por temas. La psicología va intercalada: cada lección de psicología
 * aparece justo después del contenido con el que se relaciona (decisión del usuario, 14-dic-2026).
 */
export interface Unit { id: string; title: string; goal: string; lessons: string[] }
export const UNITS: Unit[] = [
  { id: 't1', title: 'Empezar con buen pie', goal: 'Saber de qué va esto y con qué mentalidad empezar.', lessons: ['ini-palabras-basicas', 'que-es-trading', 'psi-decision-resultado'] },
  { id: 't2', title: 'Cómo funciona el mercado', goal: 'Quién compra, quién vende, qué se negocia y con quién.', lessons: ['mercados-oferta-demanda', 'activos-derivados', 'broker-regulacion', 'psi-expectativas'] },
  { id: 't3', title: 'Lo que cuesta operar', goal: 'Los costes que no se ven y por qué operar mucho sale caro.', lessons: ['bid-ask-spread', 'comisiones-deslizamiento', 'pips-ticks-lotes', 'psi-fomo-overtrading'] },
  { id: 't4', title: 'Entrar y salir de una operación', goal: 'Comprar, vender, tipos de órdenes y dónde salir.', lessons: ['largos-cortos', 'tipos-ordenes', 'stop-take-profit', 'psi-aversion-perdidas'] },
  { id: 't5', title: 'El riesgo, lo primero', goal: 'Cuánto arriesgar y cómo calcular el tamaño de cada operación.', lessons: ['riesgo-por-operacion', 'tamano-posicion', 'apalancamiento-margen', 'volatilidad-capitalizacion', 'psi-sesgos'] },
  { id: 't6', title: 'Pensar en probabilidades', goal: 'Rachas, recuperación y qué hace que una forma de operar funcione.', lessons: ['ratio-beneficio-riesgo', 'drawdown-recuperacion', 'psi-revenge-rachas', 'esperanza-matematica', 'psi-plan-disciplina'] },
]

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
  inicio: 'Primeros pasos', psicologia: 'Psicología', riesgo: 'Gestión de riesgos', fundamentos: 'Fundamentos',
}

/** Banco completo de preguntas con área y lección de origen. */
export const QUESTION_BANK: Question[] = LESSONS.flatMap(l => l.questions.map(q => ({ ...q, area: l.module, lesson: l.id })))

export const TOTAL_TOPICS = LESSONS.length + MODULES.reduce((a, m) => a + (m.pendingTopics?.length ?? 0), 0)
