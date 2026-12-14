import { NAV, type NavItem } from '../data/nav'
import { PageHead, StatusBadge } from '../components/ui'
import { Icon } from '../components/Icon'
import { href } from '../lib/router'
import { setState, useStore } from '../lib/store'
import { usePageContext } from '../lib/pageContext'

export function PendingPage({ item }: { item: NavItem }) {
  usePageContext({ section: item.label, detail: 'sección pendiente' })
  return (
    <div style={{ maxWidth: 820 }}>
      <PageHead eyebrow={item.phase ? `Fase ${item.phase} del desarrollo` : 'Pendiente'} title={item.label} />
      <div className="card stack">
        <div className="row"><StatusBadge status={item.status} /></div>
        <p>Esta sección forma parte del alcance obligatorio de Aitors Trading, pero <b>todavía no está construida</b>. Para no mostrar botones decorativos ni datos inventados, aquí solo verás lo que incluirá y qué falta para hacerla.</p>
        <div className="callout"><p><b>Qué incluirá:</b> {item.plan}</p></div>
        <div className="callout warn"><p><b>Qué hace falta:</b> {item.needs}</p></div>
        <div className="row">
          <a className="btn" href={href('/estado')}><Icon name="status" /> Ver el estado de todas las funcionalidades</a>
          <a className="btn ghost" href={href('/')}>Volver al dashboard</a>
        </div>
      </div>
    </div>
  )
}

export function NotFound() {
  usePageContext({ section: 'Página no encontrada' })
  return (
    <div style={{ maxWidth: 640 }}>
      <PageHead title="Página no encontrada">El enlace no existe o ha cambiado.</PageHead>
      <a className="btn primary" href={href('/')}>Ir al dashboard</a>
    </div>
  )
}

/** Mapa de todas las secciones, para no saturar el menú lateral. */
export function SectionsPage() {
  usePageContext({ section: 'Todas las secciones' })
  const fullMenu = useStore(s => s.settings.fullMenu ?? false)
  return (
    <div>
      <PageHead eyebrow="Mapa de la plataforma" title="Todas las secciones" actions={
        <button className="btn" onClick={() => setState(s => ({ ...s, settings: { ...s.settings, fullMenu: !fullMenu } }))}>{fullMenu ? 'Volver al menú sencillo' : 'Mostrar todo en el menú'}</button>
      }><p className="muted">El menú muestra solo lo del día a día. Aquí tienes todo, incluido lo que está en preparación.</p></PageHead>
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))' }}>
        {NAV.map(g => (
          <div className="card" key={g.id}>
            <h2 style={{ marginTop: 0 }}>{g.label}</h2>
            <div className="stack" style={{ gap: 4 }}>
              {g.items.map(i => (
                <a key={i.id} href={href(i.path)} className="row between small" style={{ padding: '6px 0' }}>
                  <span className="row" style={{ gap: 8 }}><Icon name={i.icon} />{i.label}</span>
                  {i.status === 'pendiente' && <span className="badge">pronto</span>}
                </a>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
