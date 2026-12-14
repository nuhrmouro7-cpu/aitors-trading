import type { NavItem } from '../data/nav'
import { PageHead, StatusBadge } from '../components/ui'
import { Icon } from '../components/Icon'
import { href } from '../lib/router'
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
