import { useMemo, useState } from 'react'
import { AI_MODES, buildPrompt, contextBlock, claudeLink, type ContextFlags } from '../lib/claude'
import { useStore, setState } from '../lib/store'
import { PageHead, copyText, toast, StatusBadge } from '../components/ui'
import { Icon } from '../components/Icon'
import { navigate } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import { uid } from '../lib/format'
import { ChatBox } from '../components/ChatBox'
import { useChatReady } from '../lib/chat'

const ROUTE_MODE: Record<string, string> = { tutor: 'tutor', investigador: 'investigador', programador: 'programador', evaluador: 'evaluador', analista: 'diario' }

export function AIPage({ mode }: { mode?: string }) {
  const s = useStore(x => x)
  const initial = (mode && (ROUTE_MODE[mode] ?? mode)) || 'profesor'
  const [modeId, setModeId] = useState(AI_MODES.some(m => m.id === initial) ? initial : 'profesor')
  const m = AI_MODES.find(x => x.id === modeId)!
  usePageContext({ section: 'Aitors AI', detail: m.label })
  const [req, setReq] = useState('')
  const [flags, setFlags] = useState<ContextFlags>({ profile: true, progress: modeId === 'profesor', journal: modeId === 'diario', plan: modeId === 'disciplina' || modeId === 'riesgo' })
  const [answer, setAnswer] = useState('')
  const ctx = useMemo(() => contextBlock(s, flags), [s, flags])
  const prompt = buildPrompt({ mode: m, request: req, context: ctx })

  const send = async () => {
    const ok = await copyText(prompt)
    toast(ok ? 'Abriendo Claude con tu pregunta. Si no aparece escrita, pégala con Ctrl+V.' : 'No se pudo copiar: selecciona el texto manualmente.', ok ? 'ok' : 'error')
    window.open(claudeLink(prompt), '_blank', 'noopener')
  }
  const saveAnswer = () => {
    const now = new Date().toISOString()
    const id = uid('n')
    setState(st => ({ ...st, notes: [{ id, title: `Aitors AI · ${m.label}: ${req.slice(0, 50) || 'respuesta'}`, body: `**Pregunta:** ${req}\n\n${answer}`, folder: 'General', tags: ['claude', m.id], favorite: false, links: [], images: [], createdAt: now, updatedAt: now }, ...st.notes] }))
    setAnswer('')
    toast('Respuesta guardada en tu cuaderno')
    navigate(`/cuaderno?${id}`)
  }
  const ready = useChatReady()
  return (
    <div>
      <PageHead eyebrow="Inteligencia artificial" title="Pregúntale al profesor" actions={<StatusBadge status={ready ? 'implementada' : 'probada'} />}>
        {ready ? 'Claude contesta tus dudas aquí mismo. Conoce tu nivel y tu progreso en la academia (puedes cambiar qué ve más abajo).'
          : 'Escribe tu duda y se abrirá Claude, con tu cuenta, con la pregunta ya preparada y el contexto que elijas. Sin costes extra.'}
      </PageHead>
      {ready && <>
        <div className="card mb" style={{ maxWidth: 860 }}>
          <ChatBox getContext={() => ctx} suggestions={['No entiendo qué es el stop', '¿Qué debería estudiar esta semana?', 'Hazme 3 preguntas de repaso', 'Hoy estoy nervioso, ¿opero?']} />
        </div>
        <h2 className="mt">Otras formas de preguntar</h2>
      </>}
      <div className="callout mb small"><p><b>Cómo funciona:</b> 1) elige un modo, 2) escribe tu petición, 3) marca qué contexto compartir, 4) pulsa «Preguntar a Claude»: se abre con la pregunta ya escrita (si no aparece, pégala con Ctrl+V). Si quieres conservar la respuesta, pégala abajo y se guardará en tu cuaderno.</p></div>
      <div className="grid g2">
        <div className="card stack">
          <h2>1. Modo</h2>
          <div className="grid g2" style={{ gap: 6 }}>
            {AI_MODES.map(x => <button key={x.id} className={'option' + (x.id === modeId ? ' sel' : '')} onClick={() => setModeId(x.id)} style={{ padding: '8px 10px' }}><Icon name={x.icon} /><span className="small">{x.label}</span></button>)}
          </div>
          <p className="xs muted" style={{ margin: 0 }}>{m.role}</p>
        </div>
        <div className="card stack">
          <h2>2. Tu petición</h2>
          <textarea rows={5} value={req} onChange={e => setReq(e.target.value)} placeholder={m.examples[0]} />
          <div className="row">{m.examples.map(e => <button key={e} className="chip" onClick={() => setReq(e)}>{e}</button>)}</div>
          <h2 className="mt-s">3. Contexto autorizado</h2>
          <div className="grid g2">
            {([['profile', 'Mi perfil y nivel'], ['progress', 'Mi progreso académico'], ['journal', 'Resumen de mi diario'], ['plan', 'Mi plan de disciplina']] as [keyof ContextFlags, string][]).map(([k, l]) => (
              <label key={k} className="checkline"><input type="checkbox" checked={flags[k]} onChange={() => setFlags(f => ({ ...f, [k]: !f[k] }))} />{l}</label>
            ))}
          </div>
          <p className="xs muted" style={{ margin: 0 }}>Solo se incluyen resúmenes, nunca tus apuntes completos ni imágenes.</p>
          <button className="btn primary" disabled={!req.trim()} onClick={send}><Icon name="copy" /> 4. Preguntar a Claude</button>
        </div>
        <div className="card">
          <h3>Texto que se copiará</h3>
          <pre style={{ whiteSpace: 'pre-wrap', background: 'var(--bg-2)', padding: 12, borderRadius: 10, border: '1px solid var(--border)', maxHeight: 340, overflow: 'auto', margin: 0 }}>{prompt}</pre>
        </div>
        <div className="card stack">
          <h3>Guardar la respuesta de Claude</h3>
          <textarea rows={8} value={answer} onChange={e => setAnswer(e.target.value)} placeholder="Pega aquí la respuesta para guardarla en tu cuaderno…" />
          <button className="btn" disabled={!answer.trim()} onClick={saveAnswer}><Icon name="save" /> Guardar en el cuaderno</button>
          <p className="xs muted" style={{ margin: 0 }}>Integración directa futura: requeriría la API de Anthropic (de pago por uso) y un pequeño servidor para no exponer la clave. Está prevista en la arquitectura, pero no se activará sin tu autorización.</p>
        </div>
      </div>
    </div>
  )
}
