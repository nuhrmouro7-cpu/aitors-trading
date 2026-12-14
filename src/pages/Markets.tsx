import { useState } from 'react'
import { MARKETS, LEVEL_LABEL, type MarketSheet } from '../data/markets'
import { PageHead, Rating, FavButton } from '../components/ui'
import { useQuery, navigate } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import { norm } from '../lib/format'

export function MarketsPage() {
  const sel = useQuery()
  const current = MARKETS.find(m => m.id === sel)
  usePageContext({ section: 'Explorador de mercados', detail: current?.name })
  const [q, setQ] = useState('')
  const [maxDiff, setMaxDiff] = useState(5)
  const [cmp, setCmp] = useState<string[]>([])
  const list = MARKETS.filter(m => m.difficulty <= maxDiff && (!q || norm(m.name + m.short + m.description).includes(norm(q))))
  const compared = MARKETS.filter(m => cmp.includes(m.id))
  return (
    <div>
      <PageHead eyebrow="Mercados" title="Explorador de mercados">Fichas educativas de las principales categorías. Las valoraciones son cualitativas y orientativas; no hay precios en tiempo real.</PageHead>
      <div className="row mb">
        <input style={{ maxWidth: 300 }} placeholder="Buscar mercado…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar mercado" />
        <label className="row small muted">Dificultad máxima
          <select value={maxDiff} onChange={e => setMaxDiff(Number(e.target.value))} style={{ width: 'auto' }}>
            {[1, 2, 3, 4, 5].map(v => <option key={v} value={v}>{LEVEL_LABEL[v]}</option>)}
          </select>
        </label>
        {cmp.length > 0 && <span className="small muted">Comparando {cmp.length}/3 · <button className="btn ghost sm" onClick={() => setCmp([])}>Limpiar</button></span>}
      </div>
      {compared.length >= 2 && <Compare items={compared} />}
      {current ? <Sheet m={current} onBack={() => navigate('/mercados')} /> : (
        <div className="grid gauto">
          {list.map(m => (
            <div key={m.id} className="card stack" style={{ gap: 8 }}>
              <div className="card-head" style={{ marginBottom: 0 }}><h3>{m.name}</h3><label className="xs muted row" style={{ gap: 4 }}><input type="checkbox" checked={cmp.includes(m.id)} onChange={() => setCmp(c => c.includes(m.id) ? c.filter(x => x !== m.id) : c.length >= 3 ? c : [...c, m.id])} />Comparar</label></div>
              <p className="small muted" style={{ margin: 0 }}>{m.short}</p>
              <div className="small row between"><span>Volatilidad</span><Rating value={m.volatility} label="Volatilidad" /></div>
              <div className="small row between"><span>Liquidez</span><Rating value={m.liquidity} label="Liquidez" /></div>
              <div className="small row between"><span>Dificultad</span><Rating value={m.difficulty} label="Dificultad" /></div>
              <button className="btn sm" onClick={() => navigate(`/mercados?${m.id}`)}>Ver ficha completa</button>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function Sheet({ m, onBack }: { m: MarketSheet; onBack: () => void }) {
  const rows: [string, string][] = [
    ['Funcionamiento', m.how], ['Horarios', m.hours], ['Costes', m.costs], ['Apalancamiento', m.leverage], ['Capital necesario', m.capital],
    ['Diversificación', m.diversification], ['Horizonte temporal', m.horizon], ['Tiempo de dedicación', m.dedication],
    ['Disponibilidad de datos', m.data], ['Facilidad de simulación', m.simulation], ['Regulación', m.regulation],
  ]
  return (
    <div className="card">
      <button className="btn ghost sm" onClick={onBack}>← Todas las fichas</button>
      <div className="card-head mt-s"><h2>{m.name}</h2><FavButton fav={{ type: 'market', id: m.id }} /></div>
      <p>{m.description}</p>
      <div className="grid g3 mb">
        <div className="small">Volatilidad <Rating value={m.volatility} label="Volatilidad" /> <span className="muted">{LEVEL_LABEL[m.volatility]}</span></div>
        <div className="small">Liquidez <Rating value={m.liquidity} label="Liquidez" /> <span className="muted">{LEVEL_LABEL[m.liquidity]}</span></div>
        <div className="small">Dificultad <Rating value={m.difficulty} label="Dificultad" /> <span className="muted">{LEVEL_LABEL[m.difficulty]}</span></div>
      </div>
      <div className="grid g2">
        <div><h3>Características</h3><ul className="small">{m.features.map(f => <li key={f}>{f}</li>)}</ul></div>
        <div><h3>Riesgos</h3><ul className="small">{m.risks.map(f => <li key={f}>{f}</li>)}</ul></div>
      </div>
      <div className="table-wrap mt"><table><tbody>{rows.map(([k, v]) => <tr key={k}><td className="muted" style={{ width: 200 }}>{k}</td><td>{v}</td></tr>)}</tbody></table></div>
      <p className="xs muted mt">Información educativa general revisada en diciembre de 2026. Comprueba siempre las condiciones concretas de tu bróker y la normativa vigente.</p>
    </div>
  )
}

function Compare({ items }: { items: MarketSheet[] }) {
  const rows: [string, (m: MarketSheet) => React.ReactNode][] = [
    ['Volatilidad', m => <Rating value={m.volatility} label="Volatilidad" />], ['Liquidez', m => <Rating value={m.liquidity} label="Liquidez" />],
    ['Dificultad', m => <Rating value={m.difficulty} label="Dificultad" />], ['Horarios', m => m.hours], ['Costes', m => m.costs],
    ['Apalancamiento', m => m.leverage], ['Capital', m => m.capital], ['Horizonte', m => m.horizon], ['Dedicación', m => m.dedication],
  ]
  return (
    <div className="table-wrap mb">
      <table>
        <thead><tr><th>Comparación</th>{items.map(m => <th key={m.id}>{m.name}</th>)}</tr></thead>
        <tbody>{rows.map(([l, f]) => <tr key={l}><td className="muted">{l}</td>{items.map(m => <td key={m.id} className="small">{f(m)}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
}
