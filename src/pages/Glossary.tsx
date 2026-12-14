import { useEffect, useMemo, useState } from 'react'
import { GLOSSARY } from '../data/glossary'
import { LESSONS } from '../data/academy'
import { PageHead, FavButton, Empty } from '../components/ui'
import { href, useQuery } from '../lib/router'
import { norm } from '../lib/format'
import { usePageContext } from '../lib/pageContext'

const AREAS: [string, string][] = [['todas', 'Todas'], ['fundamentos', 'Fundamentos'], ['riesgo', 'Riesgo'], ['psicologia', 'Psicología'], ['analisis', 'Análisis'], ['mercados', 'Mercados']]

export function GlossaryPage() {
  const sel = useQuery()
  usePageContext({ section: 'Glosario financiero', detail: sel ? GLOSSARY.find(t => t.id === sel)?.term : undefined })
  const [q, setQ] = useState('')
  const [area, setArea] = useState('todas')
  const list = useMemo(() => GLOSSARY.filter(t => (area === 'todas' || t.area === area) && (!q || norm(t.term + ' ' + t.def).includes(norm(q)))).sort((a, b) => a.term.localeCompare(b.term, 'es')), [q, area])
  useEffect(() => { if (sel) document.getElementById('t-' + sel)?.scrollIntoView({ block: 'center' }) }, [sel])
  return (
    <div>
      <PageHead eyebrow="Formación" title="Glosario financiero">{GLOSSARY.length} términos con definiciones breves. Repásalos con las <a href={href('/examenes/tarjetas')}>tarjetas de memoria</a>.</PageHead>
      <div className="row mb">
        <input style={{ maxWidth: 340 }} placeholder="Buscar término…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar término" />
        {AREAS.map(([id, l]) => <button key={id} className="chip" aria-pressed={area === id} onClick={() => setArea(id)}>{l}</button>)}
      </div>
      {list.length === 0 ? <Empty icon="search" title="Sin resultados" /> : (
        <div className="grid g2">
          {list.map(t => {
            const lessons = LESSONS.filter(l => l.glossary.includes(t.id))
            return (
              <div key={t.id} id={'t-' + t.id} className="card" style={sel === t.id ? { borderColor: 'var(--blue)' } : undefined}>
                <div className="card-head"><h3>{t.term}</h3><FavButton fav={{ type: 'glossary', id: t.id }} label="" /></div>
                <p className="small" style={{ marginBottom: 6 }}>{t.def}</p>
                {lessons.length > 0 && <div className="xs muted">Aparece en: {lessons.map((l, i) => <span key={l.id}>{i ? ' · ' : ''}<a href={href(`/academia/leccion/${l.id}`)}>{l.title}</a></span>)}</div>}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
