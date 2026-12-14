import { useEffect, useRef, useState } from 'react'
import { streamChat, useChatReady, type ChatMsg } from '../lib/chat'
import { setState } from '../lib/store'
import { uid } from '../lib/format'
import { href, navigate } from '../lib/router'
import { Markdown } from './Markdown'
import { Icon } from './Icon'
import { toast } from './ui'

/** Chat con Claude dentro de la web. El contexto se calcula en cada envío. */
export function ChatBox({ getContext, suggestions = [], placeholder = 'Escribe tu duda…', compact = false }: {
  getContext: () => string
  suggestions?: string[]
  placeholder?: string
  compact?: boolean
}) {
  const ready = useChatReady()
  const [msgs, setMsgs] = useState<ChatMsg[]>([])
  const [draft, setDraft] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const abort = useRef<AbortController | null>(null)
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }) }, [msgs])
  useEffect(() => () => abort.current?.abort(), [])

  if (!ready) return (
    <div className="callout small">
      <p><b>El chat todavía no está activado.</b> Cuando esté configurado, aquí podrás preguntar y Claude te contestará directamente. Se activa en <a href={href('/ajustes')}>Configuración → Chat con IA</a>.</p>
    </div>
  )

  const send = async (text: string) => {
    const q = text.trim().slice(0, 4000)
    if (!q || busy) return
    const history: ChatMsg[] = [...msgs, { role: 'user' as const, content: q }].slice(-39)
    while (history.length && history[0].role !== 'user') history.shift()
    setMsgs([...history, { role: 'assistant', content: '' }])
    setDraft(''); setError(''); setBusy(true)
    const ctrl = new AbortController(); abort.current = ctrl
    let acc = ''
    try {
      await streamChat({ messages: history, context: getContext(), signal: ctrl.signal, onText: t => {
        acc += t
        setMsgs(m => { const c = [...m]; c[c.length - 1] = { role: 'assistant' as const, content: acc }; return c })
      } })
      if (!acc) setMsgs(m => m.slice(0, -1))
    } catch (e) {
      setError((e as Error).message)
      setMsgs(m => (acc ? m : m.slice(0, -1)))
    } finally { setBusy(false) }
  }

  const save = () => {
    const now = new Date().toISOString(); const id = uid('n')
    const body = msgs.map(m => `**${m.role === 'user' ? 'Yo' : 'Profesor'}:** ${m.content}`).join('\n\n')
    setState(s => ({ ...s, notes: [{ id, title: `Chat con el profesor · ${msgs[0]?.content.slice(0, 40) ?? ''}`, body, folder: 'General', tags: ['ia'], favorite: false, links: [], images: [], createdAt: now, updatedAt: now }, ...s.notes] }))
    toast('Conversación guardada en tu cuaderno'); navigate(`/cuaderno?${id}`)
  }

  return (
    <div className="talk">
      <div className="talk-log" style={compact ? { maxHeight: 'none' } : undefined} aria-live="polite">
        {msgs.length === 0 && <div className="bubble bot">¡Hola! Pregúntame lo que quieras sobre trading, sobre la lección que estés haciendo o sobre cómo te sientes al operar.</div>}
        {msgs.map((m, k) => <div key={k} className={'bubble ' + (m.role === 'user' ? 'me' : 'bot')}>
          {m.role === 'assistant' ? (m.content ? <Markdown text={m.content} /> : <span className="muted">Pensando…</span>) : m.content}
        </div>)}
        <div ref={end} />
      </div>
      {error && <div className="callout danger small"><p>{error}</p></div>}
      {msgs.length === 0 && suggestions.length > 0 && <div className="row">{suggestions.map(s => <button key={s} className="chip" onClick={() => send(s)}>{s}</button>)}</div>}
      <form className="row" onSubmit={e => { e.preventDefault(); send(draft) }}>
        <textarea className="input" rows={compact ? 2 : 2} style={{ flex: 1, minWidth: 0, resize: 'vertical' }} maxLength={4000} value={draft} placeholder={placeholder}
          onChange={e => setDraft(e.target.value)} onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(draft) } }} aria-label="Tu pregunta" />
        {busy ? <button type="button" className="btn" onClick={() => abort.current?.abort()}><Icon name="pause" /> Parar</button>
          : <button type="submit" className="btn primary" disabled={!draft.trim()}><Icon name="play" /> Enviar</button>}
      </form>
      {msgs.length > 1 && !busy && <div className="row small">
        <button className="btn ghost sm" onClick={save}><Icon name="save" /> Guardar en el cuaderno</button>
        <button className="btn ghost sm" onClick={() => { setMsgs([]); setError('') }}>Nueva conversación</button>
      </div>}
      <p className="xs muted" style={{ margin: 0 }}>Responde Claude. Puede equivocarse: contrasta lo importante. Es formación, no asesoramiento.</p>
    </div>
  )
}
