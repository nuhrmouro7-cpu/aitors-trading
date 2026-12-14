import { useMemo, useState } from 'react'
import { setState, useStore } from '../lib/store'
import { PageHead, Empty, Modal, toast, confirmDialog, ContextMenu, download, compressImage, NumField } from '../components/ui'
import { Icon } from '../components/Icon'
import { eurSigned, eur, rMult, uid, dayKey, norm, date } from '../lib/format'
import { rOf, toCSV, stats } from '../lib/journal'
import { EMOTIONS, emoLabel } from './Psychology'
import { href, navigate, useQuery } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import type { JournalEntry, Emotion } from '../lib/types'

const ERRORS = ['Entrada impulsiva', 'Sin stop', 'Mover el stop', 'Sobretamaño', 'Operar en noticia', 'Salida anticipada', 'Fuera de horario', 'Sin checklist']
const MARKETS = ['Acciones', 'Índices', 'Forex', 'Criptomonedas', 'Materias primas', 'Futuros', 'ETFs', 'Otro']
const TFS = ['1m', '5m', '15m', '1h', '4h', 'Diario', 'Semanal']

function blank(): JournalEntry {
  const now = new Date().toISOString()
  return { id: '', date: dayKey(), asset: '', market: 'Índices', timeframe: '15m', strategy: '', side: 'long', hypothesis: '', entryReason: '', exitReason: '', result: 0, risk: 100, fees: 0, emotion: '', errors: [], followedPlan: true, reflection: '', learning: '', tags: [], images: [], createdAt: now, updatedAt: now }
}

export function JournalPage() {
  const sel = useQuery()
  usePageContext({ section: 'Diario inteligente' })
  const journal = useStore(s => s.journal)
  const [editing, setEditing] = useState<JournalEntry | null>(null)
  const [q, setQ] = useState('')
  const [fResult, setFResult] = useState<'todas' | 'ganadoras' | 'perdedoras'>('todas')
  const [fPlan, setFPlan] = useState<'todas' | 'si' | 'no'>('todas')
  const [sort, setSort] = useState<'fecha' | 'resultado' | 'r'>('fecha')
  const list = useMemo(() => {
    const out = journal.filter(e =>
      (!q || norm([e.asset, e.strategy, e.hypothesis, e.reflection, e.learning, e.tags.join(' ')].join(' ')).includes(norm(q))) &&
      (fResult === 'todas' || (fResult === 'ganadoras' ? e.result - e.fees > 0 : e.result - e.fees < 0)) &&
      (fPlan === 'todas' || (fPlan === 'si' ? e.followedPlan : !e.followedPlan)))
    return out.sort((a, b) => sort === 'fecha' ? b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt) : sort === 'resultado' ? (b.result - b.fees) - (a.result - a.fees) : (rOf(b) ?? -1e9) - (rOf(a) ?? -1e9))
  }, [journal, q, fResult, fPlan, sort])
  const st = useMemo(() => stats(journal), [journal])
  const detail = journal.find(e => e.id === sel)

  const remove = async (e: JournalEntry) => {
    if (await confirmDialog({ title: 'Eliminar registro', body: `¿Eliminar la operación de ${e.asset} del ${e.date}? No se puede deshacer.`, confirm: 'Eliminar', danger: true })) {
      setState(s => ({ ...s, journal: s.journal.filter(x => x.id !== e.id) })); toast('Registro eliminado'); if (sel === e.id) navigate('/diario')
    }
  }
  return (
    <div>
      <PageHead eyebrow="Espacio personal" title="Diario inteligente" actions={<>
        <button className="btn" disabled={!journal.length} onClick={() => { download(`diario-aitors-${dayKey()}.csv`, toCSV(journal), 'text/csv'); toast('CSV exportado') }}><Icon name="download" /> Exportar CSV</button>
        <button className="btn primary" onClick={() => setEditing(blank())}><Icon name="plus" /> Nueva operación</button>
      </>}>Registra cada operación (simulada o de práctica) con su contexto emocional. Las métricas se calculan en múltiplos de R: resultado ÷ riesgo.</PageHead>

      {journal.length > 0 && (
        <div className="grid g4 mb">
          <div className="card kpi"><div className="label">Operaciones</div><div className="value">{st.n}</div></div>
          <div className="card kpi"><div className="label">Resultado neto</div><div className={'value ' + (st.netResult >= 0 ? 'pos' : 'neg')}>{eurSigned(st.netResult)}</div></div>
          <div className="card kpi"><div className="label">Esperanza</div><div className={'value ' + (st.expectancyR >= 0 ? 'pos' : 'neg')}>{rMult(st.expectancyR)}</div><div className="sub">{st.n < 20 ? 'Muestra pequeña: no concluyente' : `${st.nR} operaciones con riesgo`}</div></div>
          <div className="card kpi"><div className="label">Dentro del plan</div><div className="value">{Math.round(st.planRate * 100)} %</div><div className="sub"><a href={href('/estadisticas')}>Ver estadísticas completas</a></div></div>
        </div>
      )}

      {detail ? <Detail e={detail} onEdit={() => setEditing(detail)} onDelete={() => remove(detail)} /> : (
        <>
          <div className="row mb">
            <input style={{ maxWidth: 280 }} placeholder="Buscar activo, estrategia, etiqueta…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar en el diario" />
            <select style={{ width: 'auto' }} value={fResult} onChange={e => setFResult(e.target.value as typeof fResult)} aria-label="Filtrar por resultado"><option value="todas">Todas</option><option value="ganadoras">Ganadoras</option><option value="perdedoras">Perdedoras</option></select>
            <select style={{ width: 'auto' }} value={fPlan} onChange={e => setFPlan(e.target.value as typeof fPlan)} aria-label="Filtrar por plan"><option value="todas">Plan: todas</option><option value="si">Dentro del plan</option><option value="no">Fuera del plan</option></select>
            <select style={{ width: 'auto' }} value={sort} onChange={e => setSort(e.target.value as typeof sort)} aria-label="Ordenar"><option value="fecha">Más recientes</option><option value="resultado">Por resultado</option><option value="r">Por R</option></select>
          </div>
          {journal.length === 0 ? <Empty icon="journal" title="Tu diario está vacío" action={<button className="btn primary" onClick={() => setEditing(blank())}>Registrar la primera operación</button>}>Cuando practiques (con el simulador en la fase 6, o en una cuenta demo), registra aquí cada operación. El diario detecta incumplimientos del plan y patrones cuando hay suficientes datos.</Empty> :
            list.length === 0 ? <Empty icon="search" title="Sin resultados con estos filtros" /> : (
              <div className="table-wrap"><table>
                <thead><tr><th>Fecha</th><th>Activo</th><th>Lado</th><th>Estrategia</th><th className="r">Resultado</th><th className="r">R</th><th>Emoción</th><th>Plan</th><th></th></tr></thead>
                <tbody>{list.map(e => {
                  const r = rOf(e); const net = e.result - e.fees
                  return (
                    <tr key={e.id} style={{ cursor: 'pointer' }} onClick={() => navigate(`/diario?${e.id}`)}>
                      <td>{e.date}</td><td><b>{e.asset}</b><div className="xs muted">{e.market} · {e.timeframe}</div></td><td>{e.side === 'long' ? 'Largo' : 'Corto'}</td><td>{e.strategy || '—'}</td>
                      <td className={'r ' + (net > 0 ? 'pos' : net < 0 ? 'neg' : '')}>{eurSigned(net)}</td><td className={'r ' + ((r ?? 0) > 0 ? 'pos' : (r ?? 0) < 0 ? 'neg' : '')}>{r === null ? '—' : rMult(r)}</td>
                      <td className="small">{emoLabel(e.emotion)}</td><td>{e.followedPlan ? <span className="badge green">Sí</span> : <span className="badge red">No</span>}</td>
                      <td><ContextMenu items={[{ label: 'Ver', icon: 'eye', onClick: () => navigate(`/diario?${e.id}`) }, { label: 'Editar', icon: 'edit', onClick: () => setEditing(e) }, { label: 'Duplicar', icon: 'copy', onClick: () => setEditing({ ...e, id: '', date: dayKey(), images: [] }) }, { label: 'Eliminar', icon: 'trash', danger: true, onClick: () => remove(e) }]} /></td>
                    </tr>
                  )
                })}</tbody>
              </table></div>
            )}
        </>
      )}
      {editing && <EntryForm initial={editing} onClose={() => setEditing(null)} />}
    </div>
  )
}

function Detail({ e, onEdit, onDelete }: { e: JournalEntry; onEdit: () => void; onDelete: () => void }) {
  const r = rOf(e); const net = e.result - e.fees
  const rows: [string, string][] = [['Hipótesis', e.hypothesis], ['Motivo de entrada', e.entryReason], ['Motivo de salida', e.exitReason], ['Reflexión', e.reflection], ['Aprendizaje', e.learning]]
  return (
    <div className="card">
      <div className="row between"><a className="small" href={href('/diario')}>← Volver al diario</a><div className="row"><button className="btn sm" onClick={onEdit}><Icon name="edit" /> Editar</button><button className="btn danger sm" onClick={onDelete}><Icon name="trash" /> Eliminar</button></div></div>
      <h2 className="mt-s">{e.asset} · {e.side === 'long' ? 'Largo' : 'Corto'} · {e.date}</h2>
      <div className="grid g4 mb">
        <div><div className="xs muted">Resultado neto</div><b className={net >= 0 ? 'pos' : 'neg'}>{eurSigned(net)}</b></div>
        <div><div className="xs muted">Múltiplo R</div><b>{r === null ? '—' : rMult(r)}</b></div>
        <div><div className="xs muted">Riesgo / comisiones</div><b>{eur(e.risk)} / {eur(e.fees)}</b></div>
        <div><div className="xs muted">Plan</div>{e.followedPlan ? <span className="badge green">Cumplido</span> : <span className="badge red">Incumplido</span>}</div>
      </div>
      <p className="small muted">{e.market} · {e.timeframe} · Estrategia: {e.strategy || '—'} · Emoción: {emoLabel(e.emotion)}</p>
      {e.errors.length > 0 && <div className="row mb">{e.errors.map(x => <span key={x} className="badge red">{x}</span>)}</div>}
      {rows.filter(([, v]) => v).map(([k, v]) => <div key={k} className="mb"><div className="xs muted">{k}</div><p style={{ whiteSpace: 'pre-wrap' }}>{v}</p></div>)}
      {e.tags.length > 0 && <div className="row">{e.tags.map(t => <span key={t} className="badge">#{t}</span>)}</div>}
      {e.images.length > 0 && <div className="row mt">{e.images.map((src, i) => <a key={i} href={src} target="_blank" rel="noopener noreferrer"><img src={src} className="thumb" style={{ width: 220, height: 150 }} alt={`Captura ${i + 1}`} /></a>)}</div>}
      <p className="xs muted mt">Creada {date(e.createdAt)} · actualizada {date(e.updatedAt)}</p>
    </div>
  )
}

function EntryForm({ initial, onClose }: { initial: JournalEntry; onClose: () => void }) {
  const [e, setE] = useState<JournalEntry>(initial)
  const [tags, setTags] = useState(initial.tags.join(', '))
  const set = <K extends keyof JournalEntry>(k: K, v: JournalEntry[K]) => setE(x => ({ ...x, [k]: v }))
  const valid = e.asset.trim() && e.date && Number.isFinite(e.result) && e.risk >= 0
  const save = () => {
    const now = new Date().toISOString()
    const entry = { ...e, asset: e.asset.trim(), tags: tags.split(',').map(t => t.trim()).filter(Boolean), updatedAt: now }
    setState(s => entry.id
      ? { ...s, journal: s.journal.map(x => x.id === entry.id ? entry : x) }
      : { ...s, journal: [{ ...entry, id: uid('j'), createdAt: now }, ...s.journal] })
    toast(entry.id ? 'Operación actualizada' : 'Operación registrada')
    onClose()
  }
  return (
    <Modal title={initial.id ? 'Editar operación' : 'Nueva operación'} onClose={onClose} wide>
      <div className="stack">
        <div className="grid g4">
          <label className="field">Fecha<input type="date" value={e.date} onChange={x => set('date', x.target.value)} /></label>
          <label className="field">Activo *<input value={e.asset} onChange={x => set('asset', x.target.value)} placeholder="DAX, EUR/USD, BTC…" /></label>
          <label className="field">Mercado<select value={e.market} onChange={x => set('market', x.target.value)}>{MARKETS.map(m => <option key={m}>{m}</option>)}</select></label>
          <label className="field">Temporalidad<select value={e.timeframe} onChange={x => set('timeframe', x.target.value)}>{TFS.map(m => <option key={m}>{m}</option>)}</select></label>
          <label className="field">Lado<select value={e.side} onChange={x => set('side', x.target.value as JournalEntry['side'])}><option value="long">Largo (compra)</option><option value="short">Corto (venta)</option></select></label>
          <label className="field">Estrategia / setup<input value={e.strategy} onChange={x => set('strategy', x.target.value)} placeholder="ruptura, pullback…" /></label>
          <NumField label="Resultado bruto" suffix="€" value={e.result} onChange={v => set('result', v)} hint="Negativo si perdiste" />
          <NumField label="Riesgo planificado (1 R)" suffix="€" value={e.risk} onChange={v => set('risk', v)} min={0} hint="Distancia al stop × tamaño" />
          <NumField label="Comisiones" suffix="€" value={e.fees} onChange={v => set('fees', v)} min={0} />
          <label className="field">Emoción antes de entrar<select value={e.emotion} onChange={x => set('emotion', x.target.value as Emotion | '')}><option value="">Sin indicar</option>{EMOTIONS.map(m => <option key={m} value={m}>{emoLabel(m)}</option>)}</select></label>
          <label className="checkline" style={{ alignSelf: 'end' }}><input type="checkbox" checked={e.followedPlan} onChange={() => set('followedPlan', !e.followedPlan)} />Cumplí mi plan</label>
        </div>
        <label className="field">Hipótesis<textarea rows={2} value={e.hypothesis} onChange={x => set('hypothesis', x.target.value)} placeholder="¿Qué esperabas que ocurriera y por qué? ¿Qué la invalidaba?" /></label>
        <div className="grid g2">
          <label className="field">Motivo de entrada<textarea rows={2} value={e.entryReason} onChange={x => set('entryReason', x.target.value)} /></label>
          <label className="field">Motivo de salida<textarea rows={2} value={e.exitReason} onChange={x => set('exitReason', x.target.value)} /></label>
        </div>
        <div className="small muted">Errores (si los hubo)</div>
        <div className="row">{ERRORS.map(er => <button key={er} className="chip" aria-pressed={e.errors.includes(er)} onClick={() => set('errors', e.errors.includes(er) ? e.errors.filter(x => x !== er) : [...e.errors, er])}>{er}</button>)}</div>
        <div className="grid g2">
          <label className="field">Reflexión<textarea rows={2} value={e.reflection} onChange={x => set('reflection', x.target.value)} placeholder="¿Error de ejecución o pérdida normal de la estrategia?" /></label>
          <label className="field">Aprendizaje<textarea rows={2} value={e.learning} onChange={x => set('learning', x.target.value)} /></label>
        </div>
        <label className="field">Etiquetas (separadas por comas)<input value={tags} onChange={x => setTags(x.target.value)} placeholder="noticia, apertura, prueba" /></label>
        <div>
          <label className="btn sm"><Icon name="image" /> Adjuntar captura<input type="file" accept="image/*" hidden onChange={async x => {
            const f = x.target.files?.[0]; if (!f) return
            try { const d = await compressImage(f); set('images', [...e.images, d]) } catch (err) { toast((err as Error).message, 'error') }
            x.target.value = ''
          }} /></label>
          <div className="row mt-s">{e.images.map((src, i) => <div key={i} style={{ position: 'relative' }}><img src={src} className="thumb" alt={`Captura ${i + 1}`} /><button className="btn ghost sm icon-btn" style={{ position: 'absolute', top: -6, right: -6, background: 'var(--card)' }} aria-label="Quitar captura" onClick={() => set('images', e.images.filter((_, j) => j !== i))}><Icon name="x" /></button></div>)}</div>
          <p className="xs muted">Las imágenes se reducen y se guardan en este navegador (el espacio es limitado, unos 5 MB en total).</p>
        </div>
        <div className="row" style={{ justifyContent: 'flex-end' }}>
          <button className="btn ghost" onClick={onClose}>Cancelar</button>
          <button className="btn primary" disabled={!valid} onClick={save}>Guardar</button>
        </div>
      </div>
    </Modal>
  )
}
