// Modelos de datos de Aitors Trading. Todo lo personal vive en el navegador del usuario.

export type Theme = 'dark' | 'light'

export type WidgetId =
  | 'kpis' | 'next-lesson' | 'equity' | 'academic' | 'discipline' | 'goals'
  | 'quick' | 'markets' | 'favorites' | 'events' | 'research' | 'trades'

export type KpiId =
  | 'capital' | 'initial' | 'balance' | 'equity' | 'pnl' | 'return'
  | 'open' | 'closed' | 'progress' | 'lessons' | 'exams' | 'strategies' | 'research'

export interface OnboardingResult {
  date: string
  experience: 'ninguna' | 'basica' | 'intermedia' | 'avanzada'
  hoursPerWeek: number
  goals: string[]
  math: 1 | 2 | 3 | 4 | 5
  charts: 1 | 2 | 3 | 4 | 5
  markets: string[]
  tools: string[]
  difficulties: string
  knowledgeScore: number // 0..1 en las preguntas de conocimiento
  level: 'inicial' | 'basico' | 'intermedio'
}

/** Programa de estudio personal, creado en la charla de bienvenida (petición del usuario, 14-dic-2026). */
export type WeekDay = 'L' | 'M' | 'X' | 'J' | 'V' | 'S' | 'D'
export interface StudyProgram {
  createdAt: string
  updatedAt: string
  why: string
  goal: string
  success: string
  experience: string
  days: WeekDay[]
  minutesPerDay: number
  timeSlot: string
  markets: string[]
  worry: string
  ifSkip: string
}

export interface Profile {
  name: string
  createdAt: string
  bio: string
  onboarding?: OnboardingResult
  program?: StudyProgram
}

export interface Settings {
  theme: Theme
  widgets: { id: WidgetId; visible: boolean }[]
  kpis: KpiId[]
  lastBackup?: string
  /** Menú completo con todas las secciones (por defecto, menú sencillo). */
  fullMenu?: boolean
}

export interface SimTrade {
  id: string
  symbol: string
  side: 'long' | 'short'
  qty: number
  entry: number
  exit?: number
  openedAt: string
  closedAt?: string
  fees: number
  pnl?: number
  /** Campos del simulador (0.7.0). Opcionales para no romper copias antiguas. */
  mode?: 'pasado' | 'hoy'
  assetId?: string
  stop?: number
  target?: number
  riskEur?: number
  /** Euros por cada unidad de moneda del precio (1 para € ; 1/EURUSD para $). */
  eurPerUnit?: number
  r?: number
  exitReason?: 'stop' | 'objetivo' | 'manual'
  /** Fecha de la vela (YYYY-MM-DD) de entrada y de salida. */
  entryDate?: string
  exitDate?: string
  journaled?: boolean
  /** Por qué entró (lo que escribe antes de abrir). */
  note?: string
  kind?: string
}

export interface Account {
  initialCapital: number
  createdAt: string
  trades: SimTrade[] // se llenará con el simulador (fase 6)
}

export interface QuizResult { correct: number; total: number; date: string }

export interface Academy {
  completed: Record<string, string>
  lastLesson?: string
  quiz: Record<string, QuizResult>
  studySeconds: Record<string, number> // por día YYYY-MM-DD
}

export interface ExamAnswerRecord {
  questionId: string
  correct: boolean
  given: string
}

export interface ExamAttempt {
  id: string
  date: string
  area: string
  mode: 'examen' | 'aprendizaje'
  difficulty: 0 | 1 | 2 | 3
  score: number // 0..1
  answers: ExamAnswerRecord[]
  durationSec: number
}

export interface CardState { box: number; due: string; reviews: number; lapses: number }

export type Emotion =
  | 'calma' | 'confianza' | 'ilusion' | 'aburrimiento' | 'ansiedad' | 'miedo'
  | 'frustracion' | 'euforia' | 'impaciencia' | 'ganas de recuperar' | 'cansancio'

export interface JournalEntry {
  id: string
  date: string // YYYY-MM-DD
  asset: string
  market: string
  timeframe: string
  strategy: string
  side: 'long' | 'short'
  hypothesis: string
  entryReason: string
  exitReason: string
  result: number // € (simulado o real, lo que registre el usuario)
  risk: number // € arriesgados (distancia al stop × tamaño)
  fees: number
  emotion: Emotion | ''
  errors: string[]
  followedPlan: boolean
  reflection: string
  learning: string
  tags: string[]
  images: string[] // dataURL reducidas
  createdAt: string
  updatedAt: string
}

export interface Note {
  id: string
  title: string
  body: string
  folder: string
  tags: string[]
  favorite: boolean
  links: { type: 'lesson' | 'journal' | 'url'; id: string; label: string }[]
  images: string[]
  createdAt: string
  updatedAt: string
}

export interface Goal {
  id: string
  title: string
  period: 'diario' | 'semanal'
  doneOn: string[] // claves de día (diario) o de semana (semanal)
  createdAt: string
}

export interface Checkin {
  id: string
  date: string
  sleep: number
  stress: number
  mood: number
  energy: number
  focus: number
  emotions: Emotion[]
  note: string
  advice: 'ok' | 'precaucion' | 'pausa'
}

export interface ImpulseLog {
  id: string
  date: string
  type: string
  resisted: boolean
  note: string
}

export interface DisciplinePlan {
  maxTradesPerDay: number
  maxLossPerDayR: number
  stopAfterLosses: number
  riskPerTradePct: number
  sessions: string
  rules: string[]
  updatedAt?: string
}

export interface Psychology {
  checkins: Checkin[]
  impulses: ImpulseLog[]
  plan: DisciplinePlan
  checklist: string[]
  checklistRuns: { date: string; passed: boolean }[]
  scenarios: Record<string, string> // escenario → opción elegida
}

export interface Favorite { type: 'lesson' | 'glossary' | 'market' | 'route'; id: string }

export interface AppState {
  version: 1
  profile: Profile
  settings: Settings
  account: Account
  academy: Academy
  exams: ExamAttempt[]
  cards: Record<string, CardState>
  journal: JournalEntry[]
  notes: Note[]
  folders: string[]
  goals: Goal[]
  psychology: Psychology
  favorites: Favorite[]
}
