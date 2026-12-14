import { useSyncExternalStore } from 'react'

// Enrutado por hash (#/ruta?param): funciona en GitHub Pages y abriendo el archivo en local.

function raw(): string {
  const h = window.location.hash.replace(/^#/, '')
  return h.startsWith('/') ? h : '/'
}
function current(): string { return raw().split('?')[0] }

function subscribe(cb: () => void) {
  window.addEventListener('hashchange', cb)
  return () => window.removeEventListener('hashchange', cb)
}

export function usePath(): string {
  return useSyncExternalStore(subscribe, current, () => '/')
}

/** Parte tras "?" en el hash (p. ej. un id seleccionado). */
export function useQuery(): string {
  return useSyncExternalStore(subscribe, () => decodeURIComponent(raw().split('?')[1] ?? ''), () => '')
}

export function navigate(path: string) {
  if (raw() === path) return
  window.location.hash = path
}

export function href(path: string): string { return '#' + path }

export function match(pattern: string, path: string): Record<string, string> | null {
  const p = pattern.split('/').filter(Boolean)
  const a = path.split('/').filter(Boolean)
  if (p.length !== a.length) return null
  const params: Record<string, string> = {}
  for (let i = 0; i < p.length; i++) {
    if (p[i].startsWith(':')) params[p[i].slice(1)] = decodeURIComponent(a[i])
    else if (p[i] !== a[i]) return null
  }
  return params
}
