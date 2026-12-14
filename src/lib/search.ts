import { ALL_ITEMS } from '../data/nav'
import { LESSONS } from '../data/academy'
import { GLOSSARY } from '../data/glossary'
import { MARKETS } from '../data/markets'
import type { AppState } from './types'
import { norm } from './format'

export interface Hit { type: string; title: string; subtitle: string; path: string; icon: string; score: number }

export function search(query: string, s: AppState, limit = 30): Hit[] {
  const q = norm(query.trim())
  if (!q) return []
  const terms = q.split(/\s+/).filter(Boolean)
  const hits: Hit[] = []
  const score = (title: string, body: string) => {
    const t = norm(title), b = norm(body)
    let sc = 0
    for (const w of terms) {
      if (t.startsWith(w)) sc += 6
      else if (t.includes(w)) sc += 4
      else if (b.includes(w)) sc += 1
      else return 0
    }
    return sc
  }
  const push = (h: Omit<Hit, 'score'>, body: string) => { const sc = score(h.title, body); if (sc) hits.push({ ...h, score: sc }) }
  for (const i of ALL_ITEMS) push({ type: 'Sección', title: i.label, subtitle: i.status === 'pendiente' ? 'Pendiente de desarrollo' : 'Abrir sección', path: i.path, icon: i.icon }, `${i.keywords ?? ''} ${i.plan ?? ''}`)
  for (const l of LESSONS) push({ type: 'Lección', title: l.title, subtitle: l.objective, path: `/academia/leccion/${l.id}`, icon: 'cap' }, [l.objective, ...l.simple, ...l.summary].join(' '))
  for (const g of GLOSSARY) push({ type: 'Glosario', title: g.term, subtitle: g.def, path: `/glosario?${g.id}`, icon: 'list' }, g.def)
  for (const m of MARKETS) push({ type: 'Mercado', title: m.name, subtitle: m.short, path: `/mercados?${m.id}`, icon: 'compass' }, `${m.description} ${m.how}`)
  for (const n of s.notes) push({ type: 'Apunte', title: n.title || 'Sin título', subtitle: n.folder, path: `/cuaderno?${n.id}`, icon: 'notebook' }, `${n.body} ${n.tags.join(' ')}`)
  for (const j of s.journal) push({ type: 'Diario', title: `${j.asset} · ${j.date}`, subtitle: j.strategy || j.hypothesis, path: `/diario?${j.id}`, icon: 'journal' }, `${j.hypothesis} ${j.reflection} ${j.learning} ${j.tags.join(' ')} ${j.strategy}`)
  return hits.sort((a, b) => b.score - a.score).slice(0, limit)
}
