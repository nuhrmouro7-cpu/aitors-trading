import { useEffect, useSyncExternalStore } from 'react'

// Contexto de la página actual para el tutor contextual (solo lo necesario y autorizado).
export interface PageCtx { section: string; detail?: string; examLock?: boolean; replayLock?: boolean }
let ctx: PageCtx = { section: 'Dashboard' }
const subs = new Set<() => void>()

export function usePageContext(c: PageCtx) {
  const key = JSON.stringify(c)
  useEffect(() => {
    ctx = JSON.parse(key)
    subs.forEach(s => s())
  }, [key])
}

export function useCurrentPageContext(): PageCtx {
  return useSyncExternalStore(cb => { subs.add(cb); return () => subs.delete(cb) }, () => ctx)
}
