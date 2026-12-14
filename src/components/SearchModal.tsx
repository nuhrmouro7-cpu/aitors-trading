import { useMemo, useState } from 'react'
import { Modal } from './ui'
import { Icon } from './Icon'
import { search } from '../lib/search'
import { getState } from '../lib/store'
import { navigate } from '../lib/router'

export function SearchModal({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(0)
  const hits = useMemo(() => search(q, getState(), 12), [q])
  const go = (path: string) => { onClose(); navigate(path) }
  return (
    <Modal title="Buscar en Aitors Trading" onClose={onClose}>
      <input autoFocus placeholder="Lecciones, glosario, apuntes, diario, secciones…" value={q} aria-label="Buscar"
        onChange={e => { setQ(e.target.value); setSel(0) }}
        onKeyDown={e => {
          if (e.key === 'ArrowDown') { e.preventDefault(); setSel(s => Math.min(hits.length - 1, s + 1)) }
          if (e.key === 'ArrowUp') { e.preventDefault(); setSel(s => Math.max(0, s - 1)) }
          if (e.key === 'Enter' && hits[sel]) go(hits[sel].path)
        }} />
      <div className="stack mt-s" style={{ gap: 2 }} role="listbox" aria-label="Resultados">
        {q && !hits.length && <p className="muted small mt">Sin resultados para «{q}».</p>}
        {hits.map((h, i) => (
          <a key={h.type + h.path} role="option" aria-selected={i === sel} className={'search-result' + (i === sel ? ' sel' : '')} href={'#' + h.path} onClick={e => { e.preventDefault(); go(h.path) }}>
            <Icon name={h.icon} />
            <div style={{ minWidth: 0 }}>
              <div style={{ fontWeight: 600 }}>{h.title}</div>
              <div className="xs muted" style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{h.subtitle}</div>
            </div>
            <span className="badge" style={{ marginLeft: 'auto' }}>{h.type}</span>
          </a>
        ))}
      </div>
      <p className="xs muted mt">Navega con <span className="kbd">↑</span> <span className="kbd">↓</span> y abre con <span className="kbd">Enter</span>.</p>
    </Modal>
  )
}
