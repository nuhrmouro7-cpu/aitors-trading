import type { StudyProgram, WeekDay } from './types'

/**
 * Cálculos del programa personal: ritmo, fecha estimada de fin y si va al día.
 * Funciones puras para poder probarlas.
 */

export const WEEK_DAYS: { id: WeekDay; short: string; long: string }[] = [
  { id: 'L', short: 'Lun', long: 'lunes' }, { id: 'M', short: 'Mar', long: 'martes' }, { id: 'X', short: 'Mié', long: 'miércoles' },
  { id: 'J', short: 'Jue', long: 'jueves' }, { id: 'V', short: 'Vie', long: 'viernes' }, { id: 'S', short: 'Sáb', long: 'sábado' }, { id: 'D', short: 'Dom', long: 'domingo' },
]

/** Lecciones previstas del curso completo (curso intensivo de ~6 meses, decisión del usuario). */
export const COURSE_TARGET_LESSONS = 66
/** Minutos que se calculan por lección: lectura + ejercicio + preguntas. */
export const MINUTES_PER_LESSON = 25

export function weekDayOf(d: Date): WeekDay {
  return (['D', 'L', 'M', 'X', 'J', 'V', 'S'] as const)[d.getDay()]
}

/** Lunes (00:00) de la semana de una fecha. */
export function mondayOf(d: Date): Date {
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate())
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7))
  return m
}

export function lessonsPerWeek(p: Pick<StudyProgram, 'days' | 'minutesPerDay'>): number {
  const minutes = p.days.length * p.minutesPerDay
  return Math.max(1, Math.round(minutes / MINUTES_PER_LESSON))
}

export interface ProgramStatus {
  perWeek: number
  weeksTotal: number
  finish: Date
  weeksElapsed: number
  expectedDone: number
  done: number
  diff: number // positivo: adelantado; negativo: por detrás
  doneThisWeek: number
  todayIsStudyDay: boolean
}

/**
 * completed: id de lección → fecha ISO en que se completó.
 * Se cuenta desde el lunes de la semana en que se creó el programa.
 */
export function programStatus(p: StudyProgram, completed: Record<string, string>, now = new Date(), totalLessons = COURSE_TARGET_LESSONS): ProgramStatus {
  const perWeek = lessonsPerWeek(p)
  const start = mondayOf(new Date(p.createdAt))
  const weeksTotal = Math.ceil(totalLessons / perWeek)
  const finish = new Date(start); finish.setDate(finish.getDate() + weeksTotal * 7)
  const msWeek = 7 * 24 * 3600 * 1000
  const weeksElapsed = Math.max(0, Math.floor((mondayOf(now).getTime() - start.getTime()) / msWeek))
  const expectedDone = Math.min(totalLessons, weeksElapsed * perWeek)
  const done = Object.keys(completed).length
  const thisMonday = mondayOf(now).getTime()
  const doneThisWeek = Object.values(completed).filter(iso => new Date(iso).getTime() >= thisMonday).length
  return { perWeek, weeksTotal, finish, weeksElapsed, expectedDone, done, diff: done - expectedDone, doneThisWeek, todayIsStudyDay: p.days.includes(weekDayOf(now)) }
}

/** Lecciones del curso relacionadas con cada mercado que le interesa. */
export const MARKET_LESSONS_MAP: Record<string, string[]> = {
  'Acciones': ['mer-acciones'],
  'Índices y ETF': ['mer-indices', 'mer-etf'],
  'Divisas': ['mer-forex', 'pips-ticks-lotes'],
  'Materias primas': ['mer-materias'],
  'Criptomonedas': ['mer-cripto'],
}

export function daysText(days: WeekDay[]): string {
  const names = WEEK_DAYS.filter(d => days.includes(d.id)).map(d => d.long)
  if (names.length === 7) return 'todos los días'
  if (names.length <= 1) return names.join('')
  return names.slice(0, -1).join(', ') + ' y ' + names[names.length - 1]
}
