import { NAV, STATUS_LABEL, type Status } from '../data/nav'
import { PageHead, StatusBadge } from '../components/ui'
import { href } from '../lib/router'
import { usePageContext } from '../lib/pageContext'

export function FeatureStatusPage() {
  usePageContext({ section: 'Estado de funcionalidades' })
  const all = NAV.flatMap(g => g.items)
  const count = (st: Status) => all.filter(i => i.status === st).length
  return (
    <div>
      <PageHead eyebrow="Sistema" title="Estado de funcionalidades">Estado real de cada sección, sin adornos. Versión 0.1 (diciembre de 2026).</PageHead>
      <div className="grid g4 mb">
        {(['probada', 'implementada', 'prototipo', 'pendiente'] as Status[]).map(st => <div key={st} className="card kpi"><div className="label">{STATUS_LABEL[st]}</div><div className="value">{count(st)}</div></div>)}
      </div>
      <div className="callout small mb"><p><b>Probada</b> significa: cálculos verificados con pruebas automáticas y navegación comprobada en un navegador. <b>Prototipo funcional</b>: funciona, pero con limitaciones conocidas (p. ej. Aitors AI usa Claude mediante copiar y pegar). <b>Pendiente</b>: no construida; la sección explica qué incluirá.</p></div>
      {NAV.map(g => (
        <div key={g.id} className="mb">
          <h2>{g.label}</h2>
          <div className="table-wrap"><table>
            <thead><tr><th>Sección</th><th>Estado</th><th>Fase</th><th>Notas</th></tr></thead>
            <tbody>{g.items.map(i => <tr key={i.id}><td><a href={href(i.path)}>{i.label}</a></td><td><StatusBadge status={i.status} /></td><td>{i.phase ?? (i.status === 'pendiente' ? '—' : '2–4')}</td><td className="small muted">{i.status === 'pendiente' ? i.needs : ''}</td></tr>)}</tbody>
          </table></div>
        </div>
      ))}
    </div>
  )
}

export function IntegrationsPage() {
  usePageContext({ section: 'Integraciones' })
  const rows: [string, string, string, string][] = [
    ['Claude (tutor y Aitors AI)', 'Activa (copiar y pegar)', '0 €', 'La plataforma prepara la petición con contexto y tú la pegas en claude.ai. La integración directa exigiría la API de Anthropic (pago por uso) y un servidor propio para proteger la clave: no se activará sin tu autorización.'],
    ['GitHub Pages (alojamiento)', 'Activa', '0 €', 'Publica la web como página estática. Requiere repositorio público en cuentas gratuitas; tus datos personales no se suben nunca.'],
    ['Datos de mercado', 'Pendiente (fase 5)', '0 € previsto', 'Históricos gratuitos sin clave cuando las condiciones lo permitan, e importación de CSV propios. Se indicará siempre fuente, fecha y retraso.'],
    ['Sincronización en la nube', 'No activa', '0 € (plan gratuito con límites)', 'Opcional en el futuro (p. ej. Supabase) para usar los mismos datos en varios dispositivos. Requiere crear una cuenta e iniciar sesión.'],
    ['Brókers / dinero real', 'Excluido por diseño', '—', 'Aitors Trading no ejecuta operaciones reales ni pide credenciales bancarias.'],
  ]
  return (
    <div>
      <PageHead eyebrow="Sistema" title="Integraciones">Conexiones externas, su estado real y su coste. Prioridad: lo gratuito y lo que se puede programar sin depender de terceros.</PageHead>
      <div className="table-wrap"><table>
        <thead><tr><th>Integración</th><th>Estado</th><th>Coste</th><th>Detalles</th></tr></thead>
        <tbody>{rows.map(r => <tr key={r[0]}><td><b>{r[0]}</b></td><td>{r[1]}</td><td>{r[2]}</td><td className="small">{r[3]}</td></tr>)}</tbody>
      </table></div>
    </div>
  )
}

export function DataSourcesPage() {
  usePageContext({ section: 'Fuentes de datos' })
  const rows: [string, string, string][] = [
    ['Contenido educativo', 'Redacción propia con referencias académicas y regulatorias citadas en cada lección (CNMV, ESMA, BIS, artículos con DOI).', 'En uso'],
    ['Cálculos', 'Motor propio en el navegador (src/lib/risk.ts, journal.ts) con pruebas automáticas de casos conocidos.', 'En uso'],
    ['Tus datos', 'Lo que registras (diario, cuaderno, exámenes) se guarda en tu navegador y solo se usa para tus estadísticas.', 'En uso'],
    ['Datos ficticios de demostración', 'Solo en simulaciones (Monte Carlo, ejercicio de secuencias) y siempre etiquetados como ficticios.', 'En uso'],
    ['Precios históricos', 'Candidatos gratuitos: API pública de históricos de criptomonedas, tipos de cambio de referencia del BCE, series de FRED (requiere clave gratuita). Se verificarán condiciones de uso antes de integrarlos.', 'Fase 5'],
    ['CSV importados', 'Validación de columnas OHLC, fechas, duplicados, huecos y orden cronológico.', 'Fase 5'],
    ['Calendario y noticias', 'Solo si existe una fuente gratuita con licencia compatible. No se inventarán eventos ni titulares.', 'En estudio'],
  ]
  return (
    <div>
      <PageHead eyebrow="Sistema" title="Fuentes de datos">De dónde sale cada dato de la plataforma. Ningún precio, noticia o estadística se inventa.</PageHead>
      <div className="table-wrap"><table>
        <thead><tr><th>Fuente</th><th>Descripción</th><th>Estado</th></tr></thead>
        <tbody>{rows.map(r => <tr key={r[0]}><td><b>{r[0]}</b></td><td className="small">{r[1]}</td><td>{r[2]}</td></tr>)}</tbody>
      </table></div>
    </div>
  )
}
