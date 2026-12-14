/**
 * Nota sobre 10 para exámenes y preguntas (petición usuaria 14-dic-2026):
 * puntuación clara + etiqueta (fatal, mal, regular, bien…) + qué hacer ahora.
 */
export type GradeTone = 'neg' | 'amber' | 'pos'
export interface Grade { score: number; label: string; emoji: string; tone: GradeTone; advice: string; passed: boolean }

export function grade10(correct: number, total: number): Grade {
  const score = total > 0 ? Math.round((correct / total) * 100) / 10 : 0
  if (score >= 9.5) return { score, label: 'Perfecto', emoji: '🏆', tone: 'pos', passed: true, advice: 'Lo dominas. Sigue con la siguiente lección.' }
  if (score >= 8.5) return { score, label: 'Muy bien', emoji: '🌟', tone: 'pos', passed: true, advice: 'Casi perfecto. Echa un ojo a lo que has fallado y sigue.' }
  if (score >= 6.5) return { score, label: 'Bien', emoji: '👍', tone: 'pos', passed: true, advice: 'Lo has entendido. Repasa los fallos de abajo para que no se te escapen.' }
  if (score >= 5) return { score, label: 'Regular', emoji: '😐', tone: 'amber', passed: true, advice: 'Aprobado justo. Relee las partes que has fallado y repite las preguntas mañana.' }
  if (score >= 3) return { score, label: 'Mal', emoji: '😕', tone: 'neg', passed: false, advice: 'Todavía no está asentado. Vuelve a la lección, fíjate en lo que has fallado y repítelo.' }
  return { score, label: 'Fatal', emoji: '😬', tone: 'neg', passed: false, advice: 'No pasa nada: así se aprende. Vuelve a hacer la lección con calma, paso a paso, y repite las preguntas.' }
}

/** "7,5" con coma decimal (o "10"). */
export const fmtScore = (s: number) => (Number.isInteger(s) ? String(s) : s.toFixed(1).replace('.', ','))
