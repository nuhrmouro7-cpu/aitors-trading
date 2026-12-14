// Formato numérico en español de España. Se fuerza la agrupación de miles
// (es-ES no agrupa números de 4 cifras por defecto: "10000 €").

const cache = new Map<string, Intl.NumberFormat>()
function nf(opts: Intl.NumberFormatOptions): Intl.NumberFormat {
  const key = JSON.stringify(opts)
  let f = cache.get(key)
  if (!f) {
    f = new Intl.NumberFormat('es-ES', { useGrouping: 'always', ...opts } as Intl.NumberFormatOptions)
    cache.set(key, f)
  }
  return f
}

export function eur(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—'
  return nf({ style: 'currency', currency: 'EUR', minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value)
}

/** Importe con signo explícito (+/−) para ganancias y pérdidas. */
export function eurSigned(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—'
  if (value === 0) return eur(0, decimals)
  return (value > 0 ? '+' : '−') + eur(Math.abs(value), decimals)
}

export function num(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—'
  return nf({ minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value)
}

/** value en fracción: 0.25 → "25,0 %" */
export function pct(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '—'
  return nf({ style: 'percent', minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value)
}

export function pctSigned(value: number, decimals = 1): string {
  if (!Number.isFinite(value)) return '—'
  if (value === 0) return pct(0, decimals)
  return (value > 0 ? '+' : '−') + pct(Math.abs(value), decimals)
}

export function rMult(value: number, decimals = 2): string {
  if (!Number.isFinite(value)) return '—'
  const s = num(Math.abs(value), decimals) + ' R'
  return value > 0 ? '+' + s : value < 0 ? '−' + s : s
}

export function date(iso: string | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' })
}

export function dateTime(iso: string | undefined): string {
  if (!iso) return '—'
  const d = new Date(iso)
  if (Number.isNaN(d.getTime())) return '—'
  return d.toLocaleString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })
}

/** Fecha local YYYY-MM-DD (no UTC) */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function minutes(seconds: number): string {
  if (seconds < 60) return `${Math.round(seconds)} s`
  const m = Math.round(seconds / 60)
  if (m < 60) return `${m} min`
  const h = Math.floor(m / 60)
  return `${h} h ${m % 60} min`
}

export function uid(prefix = ''): string {
  const r = typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID().slice(0, 8)
    : Math.random().toString(36).slice(2, 10)
  return prefix + Date.now().toString(36) + r
}

/** Normaliza texto para búsquedas sin tildes ni mayúsculas. */
export function norm(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()
}
