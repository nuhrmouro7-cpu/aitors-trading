import { useEffect, useMemo, useState } from 'react'
import { setState, useStore } from '../lib/store'
import { PageHead, Empty, toast, confirmDialog, ContextMenu, Modal, compressImage, download } from '../components/ui'
import { Icon } from '../components/Icon'
import { Markdown } from '../components/Markdown'
import { LESSONS, getLesson } from '../data/academy'
import { dateTime, uid, norm, dayKey } from '../lib/format'
import { href, navigate, useQuery } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import type { Note } from '../lib/types'

export const TEMPLATES: { id: string; name: string; folder: string; title: string; body: string }[] = [
  { id: 'leccion', name: 'Apuntes de una lección', folder: 'Lecciones', title: 'Apuntes: ', body: '## Idea principal\n\n## Conceptos clave\n- \n\n## Ejemplo con mis palabras\n\n## Dudas pendientes\n- [ ] \n' },
  { id: 'activo', name: 'Análisis de un activo', folder: 'Análisis de activos', title: 'Análisis: ', body: '## Activo y temporalidad\n\n## Contexto (tendencia, niveles)\n\n## Escenario principal\n\n## Escenario alternativo\n\n## Qué invalidaría el análisis\n\n## Fuente y fecha de los datos\n' },
  { id: 'estrategia', name: 'Investigación de una estrategia', folder: 'Estrategias', title: 'Estrategia: ', body: '## Hipótesis (falsable)\n\n## Reglas de entrada\n- \n\n## Reglas de salida e invalidación\n- \n\n## Gestión del riesgo\n\n## Costes estimados\n\n## Cómo la voy a comprobar\n- [ ] Definir datos y periodo\n- [ ] Backtest con costes\n- [ ] Validación fuera de muestra\n' },
  { id: 'psicologia', name: 'Reflexión psicológica', folder: 'Psicología', title: 'Reflexión: ', body: '## Situación\n\n## Qué sentí\n\n## Qué hice\n\n## Qué haré diferente (regla medible)\n' },
  { id: 'plan', name: 'Plan de trading', folder: 'Estrategias', title: 'Plan de trading', body: '## Mercados y horario\n\n## Estrategias permitidas\n\n## Riesgo por operación y límites diarios\n\n## Rutina antes / durante / después\n\n## Cuándo paro\n' },
  { id: 'semanal', name: 'Resumen semanal', folder: 'General', title: 'Resumen semana ', body: '## Qué he estudiado\n\n## Resultados del diario (en R)\n\n## Cumplimiento del plan\n\n## 2 mejores y 2 peores decisiones\n\n## Una lección en una frase\n\n## Objetivos de la próxima semana\n- [ ] \n' },
  { id: 'errores', name: 'Revisión de errores', folder: 'Psicología', title: 'Revisión de errores ', body: '## Error\n\n## Cuántas veces ha ocurrido\n\n## Causa (cansancio, emoción, horario…)\n\n## Nueva regla\n\n## Cómo comprobaré que la cumplo\n' },
]

export function NotebookPage() {
  const sel = useQuery()
  const notes = useStore(s => s.notes)
  const folders = useStore(s => s.folders)
  const [folder, setFolder] = useState<string>('Todas')
  const [q, setQ] = useState('')
  const [tpl, setTpl] = useState(false)
  const [newFolder, setNewFolder] = useState('')
  const current = notes.find(n => n.id === sel)
  usePageContext({ section: 'Cuaderno personal', detail: current?.title })
  const list = useMemo(() => notes
    .filter(n => (folder === 'Todas' || (folder === '★ Favoritos' ? n.favorite : n.folder === folder)) && (!q || norm(n.title + ' ' + n.body + ' ' + n.tags.join(' ')).includes(norm(q))))
    .sort((a, b) => Number(b.favorite) - Number(a.favorite) || b.updatedAt.localeCompare(a.updatedAt)), [notes, folder, q])

  const create = (t?: typeof TEMPLATES[number]) => {
    const now = new Date().toISOString()
    const n: Note = { id: uid('n'), title: t ? t.title + (t.id === 'semanal' ? dayKey() : '') : 'Nuevo apunte', body: t?.body ?? '', folder: t?.folder ?? (folder !== 'Todas' && folder !== '★ Favoritos' ? folder : 'General'), tags: [], favorite: false, links: [], images: [], createdAt: now, updatedAt: now }
    setState(s => ({ ...s, notes: [n, ...s.notes] }))
    navigate(`/cuaderno?${n.id}`)
    setTpl(false)
  }
  return (
    <div>
      <PageHead eyebrow="Espacio personal" title="Cuaderno personal" actions={<>
        <button className="btn" disabled={!notes.length} onClick={() => { download(`cuaderno-aitors-${dayKey()}.md`, notes.map(n => `# ${n.title}\n\n_Carpeta: ${n.folder} · Etiquetas: ${n.tags.join(', ') || '—'} · ${n.updatedAt.slice(0, 10)}_\n\n${n.body}\n`).join('\n---\n\n'), 'text/markdown'); toast('Cuaderno exportado en Markdown') }}><Icon name="download" /> Exportar</button>
        <button className="btn" onClick={() => setTpl(true)}><Icon name="list" /> Desde plantilla</button>
        <button className="btn primary" onClick={() => create()}><Icon name="plus" /> Nuevo apunte</button>
      </>}>Apuntes, fórmulas, código, enlaces, tareas y reflexiones. Admite formato sencillo: **negrita**, `código`, listas, tareas "- [ ]" y títulos "##".</PageHead>
      <div className="split">
        <div className="card stack" style={{ alignSelf: 'start', gap: 8 }}>
          <input placeholder="Buscar en apuntes…" value={q} onChange={e => setQ(e.target.value)} aria-label="Buscar en apuntes" />
          <div className="stack" style={{ gap: 2 }}>
            {['Todas', '★ Favoritos', ...folders].map(f => (
              <button key={f} className={'list-item row between' + (folder === f ? ' active' : '')} style={{ background: 'none', font: 'inherit', color: 'inherit', textAlign: 'left' }} onClick={() => setFolder(f)}>
                <span className="row" style={{ gap: 8 }}><Icon name={f === '★ Favoritos' ? 'star' : 'folder'} />{f}</span>
                <span className="xs muted">{f === 'Todas' ? notes.length : f === '★ Favoritos' ? notes.filter(n => n.favorite).length : notes.filter(n => n.folder === f).length}</span>
              </button>
            ))}
          </div>
          <div className="row" style={{ flexWrap: 'nowrap', gap: 6 }}>
            <input value={newFolder} onChange={e => setNewFolder(e.target.value)} placeholder="Nueva carpeta" aria-label="Nombre de la nueva carpeta" />
            <button className="btn sm icon-btn" aria-label="Crear carpeta" disabled={!newFolder.trim() || folders.includes(newFolder.trim())} onClick={() => { setState(s => ({ ...s, folders: [...s.folders, newFolder.trim()] })); setNewFolder('') }}><Icon name="plus" /></button>
          </div>
          <hr style={{ margin: '4px 0' }} />
          <div className="stack" style={{ gap: 2, maxHeight: 420, overflow: 'auto' }}>
            {list.length === 0 && <p className="small muted">Sin apuntes aquí.</p>}
            {list.map(n => (
              <a key={n.id} href={href(`/cuaderno?${n.id}`)} className={'list-item' + (n.id === sel ? ' active' : '')} style={{ color: 'inherit', textDecoration: 'none' }}>
                <div className="row" style={{ gap: 6, flexWrap: 'nowrap' }}>{n.favorite && <Icon name="star" />}<b style={{ whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{n.title || 'Sin título'}</b></div>
                <div className="xs muted">{n.folder} · {dateTime(n.updatedAt)}</div>
              </a>
            ))}
          </div>
        </div>
        <div>
          {current ? <Editor key={current.id} note={current} folders={folders} /> : (
            <Empty icon="notebook" title={notes.length ? 'Elige un apunte' : 'Tu cuaderno está vacío'} action={<div className="row" style={{ justifyContent: 'center' }}><button className="btn primary" onClick={() => create()}>Nuevo apunte</button><button className="btn" onClick={() => setTpl(true)}>Usar plantilla</button></div>}>
              Organiza por carpetas y etiquetas, relaciona apuntes con lecciones y operaciones del diario.
            </Empty>
          )}
        </div>
      </div>
      {tpl && (
        <Modal title="Elige una plantilla" onClose={() => setTpl(false)}>
          <div className="grid g2">{TEMPLATES.map(t => <button key={t.id} className="option" onClick={() => create(t)}><Icon name="notebook" /><div><b>{t.name}</b><div className="xs muted">Carpeta: {t.folder}</div></div></button>)}</div>
        </Modal>
      )}
    </div>
  )
}

function Editor({ note, folders }: { note: Note; folders: string[] }) {
  const journal = useStore(s => s.journal)
  const [n, setN] = useState(note)
  const [mode, setMode] = useState<'editar' | 'ver'>(note.body ? 'ver' : 'editar')
  const [tags, setTags] = useState(note.tags.join(', '))
  const [linkType, setLinkType] = useState<'lesson' | 'journal' | 'url'>('lesson')
  const [linkVal, setLinkVal] = useState('')
  const dirty = JSON.stringify({ ...n, tags: tags.split(',').map(t => t.trim()).filter(Boolean) }) !== JSON.stringify(note)
  const save = (next = n) => {
    const saved = { ...next, tags: tags.split(',').map(t => t.trim()).filter(Boolean), updatedAt: new Date().toISOString() }
    setState(s => ({ ...s, notes: s.notes.map(x => x.id === saved.id ? saved : x) }))
    setN(saved)
  }
  useEffect(() => {
    if (!dirty) return
    const t = setTimeout(() => save(), 1200)
    return () => clearTimeout(t)
  }) // autoguardado
  const toggleTask = (line: number) => {
    const lines = n.body.split('\n')
    lines[line] = lines[line].replace(/\[( |x|X)\]/, m => (m === '[ ]' ? '[x]' : '[ ]'))
    const next = { ...n, body: lines.join('\n') }
    setN(next); save(next)
  }
  const remove = async () => {
    if (await confirmDialog({ title: 'Eliminar apunte', body: `¿Eliminar «${n.title}»? No se puede deshacer.`, confirm: 'Eliminar', danger: true })) {
      setState(s => ({ ...s, notes: s.notes.filter(x => x.id !== n.id) })); navigate('/cuaderno'); toast('Apunte eliminado')
    }
  }
  const addLink = () => {
    let link: Note['links'][number] | null = null
    if (linkType === 'lesson') { const l = getLesson(linkVal); if (l) link = { type: 'lesson', id: l.id, label: l.title } }
    if (linkType === 'journal') { const j = journal.find(x => x.id === linkVal); if (j) link = { type: 'journal', id: j.id, label: `${j.asset} · ${j.date}` } }
    if (linkType === 'url') { if (/^https?:\/\/\S+$/.test(linkVal.trim())) link = { type: 'url', id: linkVal.trim(), label: linkVal.trim() } ; else { toast('Introduce una URL que empiece por http:// o https://', 'error'); return } }
    if (!link) return
    const next = { ...n, links: [...n.links, link] }
    setN(next); save(next); setLinkVal('')
  }
  return (
    <div className="card stack">
      <div className="row" style={{ flexWrap: 'nowrap' }}>
        <input value={n.title} onChange={e => setN({ ...n, title: e.target.value })} aria-label="Título" style={{ fontSize: '1.15rem', fontWeight: 650 }} />
        <button className={'btn sm ' + (n.favorite ? 'blue' : '')} aria-pressed={n.favorite} aria-label="Favorito" onClick={() => { const next = { ...n, favorite: !n.favorite }; setN(next); save(next) }}><Icon name="star" /></button>
        <ContextMenu items={[
          { label: 'Duplicar', icon: 'copy', onClick: () => { const now = new Date().toISOString(); const c = { ...n, id: uid('n'), title: n.title + ' (copia)', createdAt: now, updatedAt: now }; setState(s => ({ ...s, notes: [c, ...s.notes] })); navigate(`/cuaderno?${c.id}`) } },
          { label: 'Eliminar', icon: 'trash', danger: true, onClick: remove },
        ]} />
      </div>
      <div className="row">
        <label className="row small muted" style={{ gap: 6 }}>Carpeta<select value={n.folder} onChange={e => setN({ ...n, folder: e.target.value })} style={{ width: 'auto' }}>{folders.map(f => <option key={f}>{f}</option>)}</select></label>
        <input style={{ flex: 1, minWidth: 180 }} value={tags} onChange={e => setTags(e.target.value)} placeholder="Etiquetas, separadas por comas" aria-label="Etiquetas" />
        <div className="row" style={{ gap: 4 }}><button className="chip" aria-pressed={mode === 'editar'} onClick={() => setMode('editar')}>Editar</button><button className="chip" aria-pressed={mode === 'ver'} onClick={() => { save(); setMode('ver') }}>Vista</button></div>
      </div>
      {mode === 'editar'
        ? <textarea value={n.body} onChange={e => setN({ ...n, body: e.target.value })} rows={16} style={{ fontFamily: 'var(--mono)', fontSize: '.9rem' }} aria-label="Contenido" placeholder="Escribe aquí…" />
        : <div style={{ minHeight: 200 }}>{n.body ? <Markdown text={n.body} onToggleTask={toggleTask} /> : <p className="muted">Vacío. Pulsa Editar.</p>}</div>}
      <div>
        <div className="small muted">Relacionado con</div>
        <div className="row mt-s">
          {n.links.map((l, i) => (
            <span key={i} className="badge blue">
              {l.type === 'lesson' ? <a href={href(`/academia/leccion/${l.id}`)}>{l.label}</a> : l.type === 'journal' ? <a href={href(`/diario?${l.id}`)}>{l.label}</a> : <a href={l.id} target="_blank" rel="noopener noreferrer">{l.label}</a>}
              <button className="btn ghost sm" style={{ padding: 0 }} aria-label="Quitar relación" onClick={() => { const next = { ...n, links: n.links.filter((_, j) => j !== i) }; setN(next); save(next) }}><Icon name="x" /></button>
            </span>
          ))}
        </div>
        <div className="row mt-s">
          <select value={linkType} onChange={e => { setLinkType(e.target.value as typeof linkType); setLinkVal('') }} style={{ width: 'auto' }} aria-label="Tipo de relación"><option value="lesson">Lección</option><option value="journal">Operación del diario</option><option value="url">Enlace web</option></select>
          {linkType === 'lesson' && <select value={linkVal} onChange={e => setLinkVal(e.target.value)} style={{ flex: 1 }} aria-label="Lección"><option value="">Elige lección…</option>{LESSONS.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}</select>}
          {linkType === 'journal' && <select value={linkVal} onChange={e => setLinkVal(e.target.value)} style={{ flex: 1 }} aria-label="Operación"><option value="">{journal.length ? 'Elige operación…' : 'Diario vacío'}</option>{journal.map(j => <option key={j.id} value={j.id}>{j.asset} · {j.date}</option>)}</select>}
          {linkType === 'url' && <input value={linkVal} onChange={e => setLinkVal(e.target.value)} placeholder="https://…" style={{ flex: 1 }} aria-label="URL" />}
          <button className="btn sm" disabled={!linkVal} onClick={addLink}><Icon name="link" /> Relacionar</button>
        </div>
      </div>
      <div>
        <label className="btn sm"><Icon name="image" /> Adjuntar captura<input type="file" accept="image/*" hidden onChange={async e => {
          const f = e.target.files?.[0]; if (!f) return
          try { const d = await compressImage(f); const next = { ...n, images: [...n.images, d] }; setN(next); save(next) } catch (err) { toast((err as Error).message, 'error') }
          e.target.value = ''
        }} /></label>
        <div className="row mt-s">{n.images.map((src, i) => <div key={i} style={{ position: 'relative' }}><a href={src} target="_blank" rel="noopener noreferrer"><img src={src} className="thumb" alt={`Captura ${i + 1}`} /></a><button className="btn ghost sm icon-btn" style={{ position: 'absolute', top: -6, right: -6, background: 'var(--card)' }} aria-label="Quitar captura" onClick={() => { const next = { ...n, images: n.images.filter((_, j) => j !== i) }; setN(next); save(next) }}><Icon name="x" /></button></div>)}</div>
      </div>
      <div className="row between xs muted"><span>{dirty ? 'Guardando…' : 'Guardado'} · Actualizado {dateTime(note.updatedAt)}</span><button className="btn sm" disabled={!dirty} onClick={() => { save(); toast('Apunte guardado') }}>Guardar ahora</button></div>
    </div>
  )
}
