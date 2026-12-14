import { useState } from 'react'
import { setState, useStore, replaceState } from '../lib/store'
import { createDefaultState } from '../lib/defaults'
import { PageHead, NumField, confirmDialog, toast } from '../components/ui'
import { Icon } from '../components/Icon'
import { eur } from '../lib/format'
import { href } from '../lib/router'
import { usePageContext } from '../lib/pageContext'

export function SettingsPage() {
  usePageContext({ section: 'Configuración' })
  const theme = useStore(s => s.settings.theme)
  const capital = useStore(s => s.account.initialCapital)
  const trades = useStore(s => s.account.trades.length)
  const [newCap, setNewCap] = useState(capital)
  return (
    <div style={{ maxWidth: 900 }}>
      <PageHead eyebrow="Sistema" title="Configuración" />
      <div className="stack">
        <div className="card stack">
          <h2>Apariencia</h2>
          <div className="row">
            <button className="chip" aria-pressed={theme === 'dark'} onClick={() => setState(s => ({ ...s, settings: { ...s.settings, theme: 'dark' } }))}><Icon name="moon" /> Modo oscuro</button>
            <button className="chip" aria-pressed={theme === 'light'} onClick={() => setState(s => ({ ...s, settings: { ...s.settings, theme: 'light' } }))}><Icon name="sun" /> Modo claro</button>
          </div>
          <p className="small muted" style={{ margin: 0 }}>Para mostrar u ocultar bloques del dashboard usa el botón «Personalizar» del <a href={href('/')}>dashboard</a>.</p>
        </div>
        <div className="card stack">
          <h2>Cuenta simulada</h2>
          <p className="small muted" style={{ margin: 0 }}>Capital inicial actual: <b>{eur(capital, 0)}</b> · operaciones simuladas registradas: {trades}. Todo el capital es ficticio.</p>
          <div className="row" style={{ alignItems: 'flex-end' }}>
            <div style={{ maxWidth: 240 }}><NumField label="Nuevo capital inicial" suffix="€" value={newCap} onChange={setNewCap} min={100} max={10_000_000} /></div>
            <button className="btn" disabled={newCap === capital} onClick={async () => {
              if (await confirmDialog({ title: 'Cambiar capital y reiniciar la cuenta', body: <>La cuenta simulada se reiniciará con <b>{eur(newCap, 0)}</b> y se borrarán sus operaciones simuladas. Tu academia, diario y cuaderno no se tocan.</>, confirm: 'Cambiar y reiniciar' })) {
                setState(s => ({ ...s, account: { initialCapital: newCap, createdAt: new Date().toISOString(), trades: [] } })); toast('Cuenta simulada reiniciada')
              }
            }}>Aplicar</button>
            <button className="btn danger" onClick={async () => {
              if (await confirmDialog({ title: 'Reiniciar la cuenta simulada', body: `Se borrarán las operaciones simuladas y el capital volverá a ${eur(capital, 0)}.`, confirm: 'Reiniciar', danger: true })) {
                setState(s => ({ ...s, account: { ...s.account, createdAt: new Date().toISOString(), trades: [] } })); toast('Cuenta simulada reiniciada')
              }
            }}>Reiniciar cuenta</button>
          </div>
        </div>
        <div className="card stack">
          <h2>Datos y privacidad</h2>
          <p className="small" style={{ margin: 0 }}>Todos tus datos (progreso, diario, cuaderno, chequeos) se guardan <b>solo en este navegador</b>. Nadie más puede verlos, pero tampoco se sincronizan con otros dispositivos y se pierden si borras los datos del navegador. Haz <a href={href('/datos/copias')}>copias de seguridad</a> con regularidad.</p>
          <div className="row">
            <a className="btn" href={href('/datos/copias')}><Icon name="save" /> Copias de seguridad</a>
            <button className="btn danger" onClick={async () => {
              if (await confirmDialog({ title: 'Borrar todos los datos', body: 'Se eliminarán progreso, exámenes, diario, cuaderno, objetivos y ajustes de este navegador. Te recomendamos descargar antes una copia de seguridad.', confirm: 'Borrar todo', danger: true, typed: 'BORRAR' })) {
                replaceState(createDefaultState()); toast('Datos borrados')
              }
            }}><Icon name="trash" /> Borrar todos mis datos</button>
          </div>
        </div>
      </div>
    </div>
  )
}
