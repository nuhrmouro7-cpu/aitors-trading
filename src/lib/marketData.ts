import { useEffect, useState } from 'react'
import type { MarketFile } from './marketStats'

/** Datos reales de cierre diario que descarga cada día el workflow (public/data/markets.json). */
let cache: Promise<MarketFile | null> | null = null
export function loadMarkets(): Promise<MarketFile | null> {
  if (!cache) cache = fetch('./data/markets.json', { cache: 'no-cache' }).then(r => r.ok ? r.json() as Promise<MarketFile> : null).catch(() => null)
  return cache
}
/** undefined = cargando; null = no disponible. */
export function useMarkets() {
  const [data, setData] = useState<MarketFile | null | undefined>(undefined)
  useEffect(() => { let alive = true; loadMarkets().then(d => { if (alive) setData(d) }); return () => { alive = false } }, [])
  return data
}
