import type { DisciplinePlan, JournalEntry } from './types'

// Métricas del diario en múltiplos de R (coherente con trading-journal-pro).
// R = resultado neto / riesgo planificado. Sin riesgo registrado no hay R.

export const MIN_SAMPLE_PATTERNS = 20 // por debajo no se muestran "patrones"
export const MIN_GROUP = 5

export function rOf(e: JournalEntry): number | null {
  if (!(e.risk > 0)) return null
  return (e.result - (e.fees || 0)) / e.risk
}

export interface JournalStats {
  n: number
  nR: number
  wins: number
  losses: number
  winRate: number
  netResult: number
  fees: number
  expectancyR: number
  avgWinR: number
  avgLossR: number
  profitFactor: number
  maxDrawdownR: number
  maxWinStreak: number
  maxLossStreak: number
  sqn: number
  planRate: number
  curveR: number[]
}

export function stats(entries: JournalEntry[]): JournalStats {
  const sorted = [...entries].sort((a, b) => a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt))
  const rs = sorted.map(rOf).filter((r): r is number => r !== null)
  const net = sorted.map(e => e.result - (e.fees || 0))
  const wins = net.filter(v => v > 0).length
  const losses = net.filter(v => v < 0).length
  const winR = rs.filter(r => r > 0), lossR = rs.filter(r => r < 0)
  const sum = (a: number[]) => a.reduce((x, y) => x + y, 0)
  const mean = (a: number[]) => (a.length ? sum(a) / a.length : NaN)
  const gp = sum(net.filter(v => v > 0)), gl = -sum(net.filter(v => v < 0))
  let cum = 0, peak = 0, mdd = 0
  const curve = [0]
  for (const r of rs) { cum += r; curve.push(cum); peak = Math.max(peak, cum); mdd = Math.max(mdd, peak - cum) }
  let ws = 0, ls = 0, mws = 0, mls = 0
  for (const v of net) {
    if (v > 0) { ws++; ls = 0 } else if (v < 0) { ls++; ws = 0 } else { ws = 0; ls = 0 }
    mws = Math.max(mws, ws); mls = Math.max(mls, ls)
  }
  const m = mean(rs)
  const sd = rs.length > 1 ? Math.sqrt(sum(rs.map(r => (r - m) ** 2)) / (rs.length - 1)) : NaN
  return {
    n: sorted.length,
    nR: rs.length,
    wins, losses,
    winRate: sorted.length ? wins / sorted.length : NaN,
    netResult: sum(net),
    fees: sum(sorted.map(e => e.fees || 0)),
    expectancyR: m,
    avgWinR: mean(winR),
    avgLossR: mean(lossR),
    profitFactor: gl > 0 ? gp / gl : gp > 0 ? Infinity : NaN,
    maxDrawdownR: mdd,
    maxWinStreak: mws,
    maxLossStreak: mls,
    sqn: sd > 0 ? Math.sqrt(Math.min(rs.length, 100)) * m / sd : NaN,
    planRate: sorted.length ? sorted.filter(e => e.followedPlan).length / sorted.length : NaN,
    curveR: curve,
  }
}

export function breakdown(entries: JournalEntry[], key: (e: JournalEntry) => string) {
  const groups = new Map<string, JournalEntry[]>()
  for (const e of entries) {
    const k = key(e) || 'Sin indicar'
    groups.set(k, [...(groups.get(k) ?? []), e])
  }
  return [...groups.entries()]
    .map(([k, es]) => ({ key: k, n: es.length, ...pick(stats(es)) }))
    .sort((a, b) => b.n - a.n)
}
function pick(s: JournalStats) { return { expectancyR: s.expectancyR, winRate: s.winRate, netResult: s.netResult } }

export interface Violation { date: string; rule: string; detail: string }

/** Detector de incumplimientos del plan de disciplina, por día. */
export function planViolations(entries: JournalEntry[], plan: DisciplinePlan): Violation[] {
  const byDay = new Map<string, JournalEntry[]>()
  for (const e of entries) byDay.set(e.date, [...(byDay.get(e.date) ?? []), e])
  const out: Violation[] = []
  for (const [day, es] of [...byDay.entries()].sort((a, b) => b[0].localeCompare(a[0]))) {
    const sorted = [...es].sort((a, b) => a.createdAt.localeCompare(b.createdAt))
    if (plan.maxTradesPerDay > 0 && sorted.length > plan.maxTradesPerDay) {
      out.push({ date: day, rule: 'Máximo de operaciones al día', detail: `${sorted.length} operaciones (límite ${plan.maxTradesPerDay}).` })
    }
    const dayR = sorted.map(rOf).filter((r): r is number => r !== null).reduce((a, b) => a + b, 0)
    if (plan.maxLossPerDayR > 0 && dayR <= -plan.maxLossPerDayR) {
      out.push({ date: day, rule: 'Pérdida máxima diaria', detail: `Resultado del día ${dayR.toFixed(2).replace('.', ',')} R (límite −${plan.maxLossPerDayR} R).` })
    }
    if (plan.stopAfterLosses > 0) {
      let streak = 0
      for (let i = 0; i < sorted.length; i++) {
        const v = sorted[i].result - (sorted[i].fees || 0)
        if (streak >= plan.stopAfterLosses) {
          out.push({ date: day, rule: 'Parar tras pérdidas seguidas', detail: `Se siguió operando después de ${streak} pérdidas seguidas.` })
          break
        }
        streak = v < 0 ? streak + 1 : 0
      }
    }
    const offPlan = sorted.filter(e => !e.followedPlan).length
    if (offPlan) out.push({ date: day, rule: 'Operaciones fuera del plan', detail: `${offPlan} operación(es) marcadas como fuera del plan.` })
  }
  return out
}

export function toCSV(entries: JournalEntry[]): string {
  const cols: (keyof JournalEntry)[] = ['date', 'asset', 'market', 'timeframe', 'strategy', 'side', 'hypothesis', 'entryReason', 'exitReason', 'result', 'risk', 'fees', 'emotion', 'errors', 'followedPlan', 'reflection', 'learning', 'tags']
  const esc = (v: unknown) => {
    const s = Array.isArray(v) ? v.join('|') : typeof v === 'boolean' ? (v ? 'si' : 'no') : String(v ?? '')
    return /[",\n;]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s
  }
  return [cols.join(','), ...entries.map(e => cols.map(c => esc(e[c])).join(','))].join('\n')
}
