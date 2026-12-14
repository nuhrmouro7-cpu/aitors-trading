import { useMemo, useState } from 'react'
import { PageHead, Empty } from '../components/ui'
import { Icon } from '../components/Icon'
import { search } from '../lib/search'
import { useStore } from '../lib/store'
import { href } from '../lib/router'
import { usePageContext } from '../lib/pageContext'

const TYPES = ['Todos', 'Sección', 'Lección', 'Glosario', 'Mercado', 'Apunte', 'Diario']

export function SearchPage() {
  usePageContext({ section: 'Buscador global' })
  const s = useStore(x => x)
  const [q, setQ] = useState('')
  const [type, setType] = useState('Todos')
  const hits = useMemo(() => search(q, s, 200).filter(h => type === 'Todos' || h.type === type), [q, s, type])
  return (
    <div>
      <PageHead eyebrow="General" title="Buscador global">Busca en lecciones, glosario, mercados, secciones, tus apuntes y tu diario. Atajo: <span className="kbd">Ctrl K</span></PageHead>
      <input autoFocus placeholder="Escribe al menos una palabra…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar" style={{ fontSize: '1.05rem', padding: '12px 14px' }} />
      <div className="row mt-s">{TYPES.map(t => <button key={t} className="chip" aria-pressed={type === t} onClick={() => setType(t)}>{t}</button>)}</div>
      <div className="stack mt" style={{ gap: 4 }}>
        {!q && <Empty icon="search" title="¿Qué quieres encontrar?">Por ejemplo: «spread», «apalancamiento», «revenge» o el nombre de un activo de tu diario.</Empty>}
        {q && hits.length === 0 && <Empty icon="search" title="Sin resultados">Prueba con otra palabra o quita el filtro.</Empty>}
        {hits.map(h => (
          <a key={h.type + h.path} className="search-result card flat" href={href(h.path)} style={{ padding: 12 }}>
            <Icon name={h.icon} />
            <div style={{ minWidth: 0 }}><div style={{ fontWeight: 600 }}>{h.title}</div><div className="small muted">{h.subtitle}</div></div>
            <span className="badge" style={{ marginLeft: 'auto' }}>{h.type}</span>
          </a>
        ))}
      </div>
    </div>
  )
}
