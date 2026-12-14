import { useState } from 'react'
import { getState, replaceState, setState, useStore, validateState, storageUsageBytes } from '../lib/store'
import { PageHead, Tabs, confirmDialog, toast, download } from '../components/ui'
import { Icon } from '../components/Icon'
import { toCSV } from '../lib/journal'
import { dayKey, dateTime, num } from '../lib/format'
import { navigate } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import type { AppState } from '../lib/types'

export function DataPage({ tab = 'exportar' }: { tab?: string }) {
  usePageContext({ section: tab === 'copias' ? 'Copias de seguridad' : 'Exportación e importación' })
  const t = tab === 'copias' ? 'copias' : 'exportar'
  return (
    <div style={{ maxWidth: 960 }}>
      <PageHead eyebrow="Sistema" title={t === 'copias' ? 'Copias de seguridad' : 'Exportación e importación'}>Tus datos viven en este navegador. Desde aquí puedes llevártelos, restaurarlos o pasarlos a otro dispositivo.</PageHead>
      <Tabs tabs={[{ id: 'copias', label: 'Copias de seguridad' }, { id: 'exportar', label: 'Exportar por partes' }]} value={t} onChange={v => navigate(v === 'copias' ? '/datos/copias' : '/datos')} />
      {t === 'copias' ? <Backups /> : <Exports />}
    </div>
  )
}

function Backups() {
  const last = useStore(s => s.settings.lastBackup)
  const [preview, setPreview] = useState<{ state: AppState; name: string } | null>(null)
  const [error, setError] = useState('')
  const bytes = storageUsageBytes()
  const doBackup = () => {
    const now = new Date().toISOString()
    setState(s => ({ ...s, settings: { ...s.settings, lastBackup: now } }))
    download(`aitors-trading-copia-${dayKey()}.json`, JSON.stringify({ ...getState(), settings: { ...getState().settings, lastBackup: now } }, null, 1))
    toast('Copia de seguridad descargada')
  }
  const days = last ? Math.floor((Date.now() - new Date(last).getTime()) / 86400000) : null
  return (
    <div className="grid g2">
      <div className="card stack">
        <h2>Crear copia</h2>
        <p className="small" style={{ margin: 0 }}>Descarga un archivo con todo: perfil, progreso, exámenes, tarjetas, diario, cuaderno, objetivos, psicología y ajustes.</p>
        <div className={'callout small ' + (days === null || days > 7 ? 'warn' : 'ok')}><p>{last ? `Última copia: ${dateTime(last)}${days! > 7 ? ` (hace ${days} días; se recomienda una por semana)` : ''}.` : 'Todavía no has hecho ninguna copia.'}</p></div>
        <button className="btn primary" onClick={doBackup}><Icon name="download" /> Descargar copia completa</button>
        <p className="xs muted" style={{ margin: 0 }}>Espacio usado en el navegador: {num(bytes / 1024, 0)} KB de aproximadamente 5.000 KB disponibles.</p>
      </div>
      <div className="card stack">
        <h2>Restaurar copia</h2>
        <p className="small" style={{ margin: 0 }}>Sustituye los datos actuales por los del archivo. Úsalo también para pasar tus datos a otro ordenador o navegador.</p>
        <label className="btn"><Icon name="upload" /> Elegir archivo .json<input type="file" accept="application/json,.json" hidden onChange={async e => {
          setError(''); setPreview(null)
          const f = e.target.files?.[0]; e.target.value = ''
          if (!f) return
          if (f.size > 20 * 1024 * 1024) { setError('El archivo es demasiado grande.'); return }
          try {
            const parsed = validateState(JSON.parse(await f.text()))
            if (!parsed) { setError('El archivo no es una copia válida de Aitors Trading.'); return }
            setPreview({ state: parsed, name: f.name })
          } catch { setError('No se ha podido leer el archivo: no es un JSON válido.') }
        }} /></label>
        {error && <div className="callout danger small"><p>{error}</p></div>}
        {preview && (
          <div className="callout small">
            <p><b>{preview.name}</b> · usuario: {preview.state.profile.name}</p>
            <ul style={{ margin: '6px 0' }}>
              <li>Lecciones completadas: {Object.keys(preview.state.academy.completed).length}</li>
              <li>Exámenes: {preview.state.exams.length} · Diario: {preview.state.journal.length} · Apuntes: {preview.state.notes.length}</li>
              <li>Capital inicial: {preview.state.account.initialCapital} €</li>
            </ul>
            <button className="btn primary sm" onClick={async () => {
              if (await confirmDialog({ title: 'Restaurar copia', body: 'Los datos actuales de este navegador se sustituirán por los de la copia. Si no tienes copia de los actuales, descárgala antes.', confirm: 'Restaurar', danger: true })) {
                replaceState(preview.state); setPreview(null); toast('Copia restaurada'); navigate('/')
              }
            }}>Restaurar estos datos</button>
          </div>
        )}
      </div>
    </div>
  )
}

function Exports() {
  const s = useStore(x => x)
  const items: [string, string, number, () => void][] = [
    ['Diario de trading', 'CSV compatible con hojas de cálculo y con trading-journal-pro', s.journal.length, () => download(`diario-aitors-${dayKey()}.csv`, toCSV(s.journal), 'text/csv')],
    ['Cuaderno', 'Markdown con todos los apuntes', s.notes.length, () => download(`cuaderno-aitors-${dayKey()}.md`, s.notes.map(n => `# ${n.title}\n\n${n.body}\n`).join('\n---\n\n'), 'text/markdown')],
    ['Historial de exámenes', 'JSON con cada intento y respuesta', s.exams.length, () => download(`examenes-aitors-${dayKey()}.json`, JSON.stringify(s.exams, null, 1))],
    ['Chequeos emocionales', 'CSV del diario emocional', s.psychology.checkins.length, () => download(`chequeos-aitors-${dayKey()}.csv`, ['fecha,sueno,estres,animo,energia,foco,emociones,recomendacion,nota', ...s.psychology.checkins.map(c => [c.date, c.sleep, c.stress, c.mood, c.energy, c.focus, c.emotions.join('|'), c.advice, '"' + c.note.replace(/"/g, '""') + '"'].join(','))].join('\n'), 'text/csv')],
  ]
  return (
    <div className="stack">
      {items.map(([t, d, n, f]) => (
        <div key={t} className="card row between">
          <div><b>{t}</b><div className="small muted">{d} · {n} registros</div></div>
          <button className="btn" disabled={!n} onClick={() => { f(); toast(`${t} exportado`) }}><Icon name="download" /> Exportar</button>
        </div>
      ))}
      <div className="callout small"><p><b>Importar datos de mercado (CSV):</b> llegará en la fase 5 junto con los gráficos, el Quant Lab y el backtesting, con validación de fechas, huecos, duplicados y orden cronológico.</p></div>
    </div>
  )
}
