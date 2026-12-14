import { useState } from 'react'
import { Icon } from './Icon'
import { copyText, toast } from './ui'
import { useCurrentPageContext } from '../lib/pageContext'
import { AI_MODES, buildPrompt, claudeLink } from '../lib/claude'
import { href } from '../lib/router'
import { ChatBox } from './ChatBox'
import { useChatReady } from '../lib/chat'

const QUICK = [
  { id: 'simple', label: 'Explícamelo más sencillo', text: 'Explícame esto de forma más sencilla, con una analogía de la vida diaria.' },
  { id: 'tecnico', label: 'Explicación técnica', text: 'Dame la explicación técnica, con fórmulas si las hay.' },
  { id: 'ejemplo', label: 'Dame un ejemplo', text: 'Ponme un ejemplo práctico con números.' },
  { id: 'ejercicios', label: 'Genera ejercicios', text: 'Hazme 3 preguntas de comprobación (sin darme las respuestas hasta que conteste).' },
  { id: 'relacionados', label: 'Conceptos relacionados', text: '¿Qué conceptos relacionados debería repasar y en qué orden?' },
]

export function TutorDrawer({ onClose }: { onClose: () => void }) {
  const ctx = useCurrentPageContext()
  const [q, setQ] = useState('')
  const mode = AI_MODES.find(m => m.id === 'tutor')!
  const section = ctx.section + (ctx.detail ? ` — ${ctx.detail}` : '')
  const prompt = buildPrompt({ mode, request: q, section, examLock: ctx.examLock })
  const ready = useChatReady()

  async function send(text: string) {
    const p = buildPrompt({ mode, request: text, section, examLock: ctx.examLock })
    const ok = await copyText(p)
    toast(ok ? 'Abriendo Claude con tu pregunta. Si no aparece escrita, pégala con Ctrl+V.' : 'No se pudo copiar; selecciona el texto y cópialo a mano.', ok ? 'ok' : 'error')
    window.open(claudeLink(p), '_blank', 'noopener')
  }

  return (
    <aside className="drawer" role="dialog" aria-label="Tutor contextual">
      <div className="modal-head" style={{ padding: '16px 18px 0' }}>
        <h2 className="row" style={{ gap: 8 }}><Icon name="help" /> Tutor contextual</h2>
        <button className="btn ghost icon-btn" onClick={onClose} aria-label="Cerrar tutor"><Icon name="x" /></button>
      </div>
      <div className="drawer-body stack">
        {ready && <>
          <div className="callout small"><p>Estás en <b>{section}</b>. Pregunta lo que quieras; el profesor sabe en qué sección estás.</p></div>
          {ctx.examLock && <div className="callout warn small"><p><b>Examen en curso:</b> el profesor no te dará las respuestas.</p></div>}
          <ChatBox compact getContext={() => [`Sección en la que está: ${section}.`, ctx.examLock ? 'Está haciendo un examen: NO des respuestas de preguntas, solo conceptos generales.' : ''].filter(Boolean).join('\n')}
            suggestions={QUICK.slice(0, 3).map(x => x.text)} placeholder="Ej.: no entiendo por qué el tamaño cambia si muevo el stop" />
          <a className="small" href={href('/ia')} onClick={onClose}>Abrir el chat a pantalla completa →</a>
        </>}
        {!ready && <>
        <div className="callout small">
          <p>Estás en <b>{section}</b>. Escribe tu duda y se abrirá Claude con tu cuenta y la pregunta ya preparada, con el contexto de esta sección.</p>
        </div>
        {ctx.examLock && <div className="callout warn small"><p><b>Examen en curso:</b> la petición pedirá a Claude que no revele respuestas.</p></div>}
        {ctx.replayLock && <div className="callout warn small"><p><b>Market Replay:</b> no se envía información de velas futuras.</p></div>}
        <label className="field">Tu duda
          <textarea value={q} onChange={e => setQ(e.target.value)} placeholder="Ej.: no entiendo por qué el tamaño cambia si muevo el stop" rows={4} />
        </label>
        <button className="btn primary" disabled={!q.trim()} onClick={() => send(q)}><Icon name="copy" /> Preguntar a Claude</button>
        <div>
          <div className="xs muted mb" style={{ marginBottom: 6 }}>Peticiones rápidas sobre esta sección</div>
          <div className="row">
            {QUICK.map(x => <button key={x.id} className="chip" onClick={() => send(x.text)}>{x.label}</button>)}
          </div>
        </div>
        <details>
          <summary className="small muted" style={{ cursor: 'pointer' }}>Ver el texto que se copiará</summary>
          <pre style={{ whiteSpace: 'pre-wrap', background: 'var(--bg-2)', padding: 10, borderRadius: 8, border: '1px solid var(--border)' }}>{prompt}</pre>
        </details>
        <a className="small" href={href('/ia')} onClick={onClose}>Abrir Aitors AI con más modos y contexto →</a>
        </>}
      </div>
    </aside>
  )
}
