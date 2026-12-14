import { useSyncExternalStore } from 'react'
import { createDefaultState, ALL_WIDGETS } from './defaults'
import type { AppState } from './types'

// Estado global persistido en localStorage. Un único documento JSON versionado,
// fácil de exportar como copia de seguridad.

export const STORAGE_KEY = 'aitors-trading:v1'

type Listener = () => void
const listeners = new Set<Listener>()
let state: AppState = load()
let saveTimer: ReturnType<typeof setTimeout> | undefined
let lastSaveError: string | null = null

function hasStorage(): boolean {
  try { return typeof localStorage !== 'undefined' } catch { return false }
}

function load(): AppState {
  if (!hasStorage()) return createDefaultState()
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return createDefaultState()
    const parsed = validateState(JSON.parse(raw))
    return parsed ?? createDefaultState()
  } catch {
    return createDefaultState()
  }
}

/** Rellena campos que falten (versiones anteriores) y rechaza documentos que no son de la app. */
export function validateState(input: unknown): AppState | null {
  if (!input || typeof input !== 'object') return null
  const o = input as Partial<AppState>
  if (o.version !== 1 || !o.profile || !o.account) return null
  const base = createDefaultState()
  const merged: AppState = {
    ...base,
    ...o,
    profile: { ...base.profile, ...o.profile },
    settings: { ...base.settings, ...o.settings },
    account: { ...base.account, ...o.account },
    academy: { ...base.academy, ...o.academy },
    psychology: {
      ...base.psychology,
      ...o.psychology,
      plan: { ...base.psychology.plan, ...o.psychology?.plan },
    },
  } as AppState
  // Arrays obligatorios
  for (const k of ['exams', 'journal', 'notes', 'folders', 'goals', 'favorites'] as const) {
    if (!Array.isArray(merged[k])) (merged as unknown as Record<string, unknown>)[k] = base[k]
  }
  if (!Array.isArray(merged.account.trades)) merged.account.trades = []
  if (typeof merged.account.initialCapital !== 'number' || !(merged.account.initialCapital > 0)) {
    merged.account.initialCapital = base.account.initialCapital
  }
  // Widgets nuevos que no existían en la copia guardada
  const known = new Set(merged.settings.widgets.map(w => w.id))
  for (const w of ALL_WIDGETS) if (!known.has(w.id)) merged.settings.widgets.push({ id: w.id, visible: true })
  return merged
}

function persist() {
  if (!hasStorage()) return
  clearTimeout(saveTimer)
  saveTimer = setTimeout(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
      lastSaveError = null
    } catch (e) {
      lastSaveError = e instanceof Error && e.name === 'QuotaExceededError'
        ? 'El almacenamiento del navegador está lleno. Exporta una copia y elimina imágenes antiguas.'
        : 'No se han podido guardar los cambios en este navegador.'
      window.dispatchEvent(new CustomEvent('aitors:save-error', { detail: lastSaveError }))
    }
  }, 250)
}

export function getState(): AppState { return state }

export function setState(updater: (s: AppState) => AppState) {
  state = updater(state)
  persist()
  listeners.forEach(l => l())
}

/** Reemplaza todo el estado (importar copia, borrar datos). */
export function replaceState(next: AppState) {
  state = next
  persist()
  listeners.forEach(l => l())
}

export function flush() {
  if (!hasStorage()) return
  clearTimeout(saveTimer)
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) } catch { /* se avisa en persist */ }
}

function subscribe(l: Listener) {
  listeners.add(l)
  return () => listeners.delete(l)
}

export function useStore<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStore(subscribe, () => selector(state), () => selector(state))
}

export function storageUsageBytes(): number {
  try { return new Blob([localStorage.getItem(STORAGE_KEY) ?? '']).size } catch { return 0 }
}

export function getLastSaveError() { return lastSaveError }

if (typeof window !== 'undefined') {
  window.addEventListener('beforeunload', flush)
  // Sincroniza si la app está abierta en dos pestañas
  window.addEventListener('storage', e => {
    if (e.key !== STORAGE_KEY || !e.newValue) return
    try {
      const v = validateState(JSON.parse(e.newValue))
      if (v) { state = v; listeners.forEach(l => l()) }
    } catch { /* ignorar */ }
  })
}
