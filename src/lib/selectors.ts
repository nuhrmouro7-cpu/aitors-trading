import type { AppState } from './types'
import { LESSONS, MODULES, lessonsOf } from '../data/academy'
import { dayKey } from './format'

export function accountMetrics(s: AppState) {
  const closed = s.account.trades.filter(t => t.closedAt)
  const open = s.account.trades.filter(t => !t.closedAt)
  const realized = closed.reduce((a, t) => a + (t.pnl ?? 0), 0)
  const balance = s.account.initialCapital + realized
  // Sin precios en vivo todavía no hay beneficio no realizado: el patrimonio = balance.
  const unrealized = 0
  const equity = balance + unrealized
  const curve = [s.account.initialCapital]
  for (const t of [...closed].sort((a, b) => (a.closedAt ?? '').localeCompare(b.closedAt ?? ''))) curve.push(curve[curve.length - 1] + (t.pnl ?? 0))
  return {
    initial: s.account.initialCapital, balance, equity, realized, unrealized,
    pnl: equity - s.account.initialCapital,
    ret: (equity - s.account.initialCapital) / s.account.initialCapital,
    open: open.length, closed: closed.length, available: equity, curve,
  }
}

export function academicProgress(s: AppState) {
  const done = Object.keys(s.academy.completed).filter(id => LESSONS.some(l => l.id === id)).length
  const byModule = MODULES.filter(m => m.status === 'disponible').map(m => {
    const ls = lessonsOf(m.id)
    const d = ls.filter(l => s.academy.completed[l.id]).length
    return { id: m.id, title: m.title, done: d, total: ls.length }
  })
  return { done, total: LESSONS.length, ratio: LESSONS.length ? done / LESSONS.length : 0, byModule }
}

export function studyLastDays(s: AppState, days = 14) {
  const out: { day: string; label: string; seconds: number }[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i)
    const k = dayKey(d)
    out.push({ day: k, label: d.toLocaleDateString('es-ES', { day: '2-digit' }), seconds: s.academy.studySeconds[k] ?? 0 })
  }
  return out
}

/** Clave de semana ISO (AAAA-Www) para objetivos semanales. */
export function weekKey(d = new Date()): string {
  const t = new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()))
  const day = t.getUTCDay() || 7
  t.setUTCDate(t.getUTCDate() + 4 - day)
  const y = t.getUTCFullYear()
  const w = Math.ceil(((t.getTime() - Date.UTC(y, 0, 1)) / 86400000 + 1) / 7)
  return `${y}-W${String(w).padStart(2, '0')}`
}

/** Dominio por concepto a partir del historial de exámenes y cuestionarios. */
export function conceptMastery(s: AppState) {
  const per = new Map<string, { ok: number; n: number }>()
  for (const a of s.exams) for (const r of a.answers) {
    const p = per.get(r.questionId) ?? { ok: 0, n: 0 }
    p.n++; if (r.correct) p.ok++
    per.set(r.questionId, p)
  }
  return per
}

export function disciplineSummary(s: AppState) {
  const last7 = new Date(); last7.setDate(last7.getDate() - 7)
  const since = dayKey(last7)
  const checkins = s.psychology.checkins.filter(c => c.date.slice(0, 10) >= since)
  const impulses = s.psychology.impulses.filter(i => i.date.slice(0, 10) >= since)
  const journal = s.journal.filter(j => j.date >= since)
  return {
    checkins: checkins.length,
    pauses: checkins.filter(c => c.advice === 'pausa').length,
    impulses: impulses.length,
    resisted: impulses.filter(i => i.resisted).length,
    trades: journal.length,
    inPlan: journal.filter(j => j.followedPlan).length,
    checklistRuns: s.psychology.checklistRuns.filter(r => r.date.slice(0, 10) >= since).length,
  }
}
