/**
 * Frases de ánimo al empezar cada lección y al terminarla (petición del usuario, 14-dic-2026).
 * La frase depende de cómo va el alumno y cambia cada día, pero no cambia al recargar la página.
 */

export const GENERAL = [
  '¡Ánimo! Lo estás haciendo genial.',
  'Sabemos que es difícil, pero lo vas a conseguir.',
  'No estás solo: vamos paso a paso, juntos.',
  'Rompe tus metas. Hoy das un paso más.',
  'Cada día lo haces mejor.',
  'Tu esfuerzo no pasa de largo. Sigue así.',
  'Poco a poco se llega lejos. Hoy toca un trocito más.',
  'Lo importante no es ir rápido, es no parar.',
  'Cada lección que haces es una decisión menos tomada a ciegas.',
  'Aprender cuesta. Por eso tiene tanto mérito lo que haces.',
  'Hoy sabes más que ayer. Mañana sabrás más que hoy.',
  'Confía en el proceso: la constancia gana a las prisas.',
]

export const FIRST = [
  '¡Bienvenido! Hoy empieza todo. No hace falta saber nada: para eso estamos.',
  'Lo más difícil es empezar, y ya estás aquí. ¡Vamos!',
]

export const NEW_UNIT = [
  'Tema nuevo, energía nueva. ¡Vamos a por él!',
  'Otro tema más. Mira todo lo que has avanzado hasta aquí.',
  'Empiezas un tema nuevo: lo anterior ya es tuyo.',
]

export const PSYCHOLOGY = [
  'Ahora toca entrenar la cabeza. Es la parte que más marca la diferencia.',
  'Esta es de las importantes: el mejor plan no sirve si la mente no acompaña.',
  'Respira. Esta lección va de ti, no del mercado.',
]

export const BACK = [
  '¡Qué bien verte de vuelta! Retomar también es avanzar.',
  'Has vuelto, y eso es lo que cuenta. Seguimos donde lo dejaste.',
]

export const BEHIND = [
  'Sin agobios: no es una carrera. Una lección hoy ya es avanzar.',
  'Ir un poco por detrás es normal. Lo que importa es que estás aquí.',
  'Un paso hoy vale más que diez pensados para mañana.',
]

export const ON_TRACK = [
  'Vas al día con tu plan. ¡Sigue así!',
  'Estás cumpliendo lo que te propusiste. Eso es disciplina.',
  'Semana bien encaminada. Tu esfuerzo se nota.',
]

export const DONE = [
  '¡Lección completada! Tu esfuerzo no pasa de largo.',
  '¡Hecho! Cada día lo haces mejor.',
  '¡Una más! Lo estás haciendo genial.',
  '¡Completada! Un paso más cerca de tu meta.',
]

export interface MotivationContext {
  lessonId: string
  day: string // AAAA-MM-DD
  doneCount: number
  isFirstOfUnit: boolean
  unitNumber?: number
  isPsychology: boolean
  daysSinceLast?: number
  behind?: boolean
  onTrack?: boolean
  name?: string
}

/** Número estable a partir de un texto (misma frase todo el día para la misma lección). */
export function hash(s: string): number {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
  return h >>> 0
}

export function pick<T>(list: T[], seed: string): T {
  return list[hash(seed) % list.length]
}

export function motivationFor(c: MotivationContext): string {
  const seed = c.lessonId + c.day
  let pool = GENERAL
  let prefix = ''
  if (c.doneCount === 0) pool = FIRST
  else if ((c.daysSinceLast ?? 0) >= 3) pool = BACK
  else if (c.isFirstOfUnit) { pool = NEW_UNIT; if (c.unitNumber) prefix = `Empiezas el tema ${c.unitNumber}. ` }
  else if (c.isPsychology) pool = PSYCHOLOGY
  else if (c.behind) pool = BEHIND
  else if (c.onTrack && hash(seed) % 2 === 0) pool = ON_TRACK
  const phrase = pick(pool, seed)
  // De vez en cuando, con su nombre.
  const withName = c.name && !prefix && hash(seed + 'n') % 3 === 0 && pool !== FIRST
  return prefix + (withName ? `${c.name}, ${phrase.charAt(0).toLowerCase()}${phrase.slice(1)}` : phrase)
}
