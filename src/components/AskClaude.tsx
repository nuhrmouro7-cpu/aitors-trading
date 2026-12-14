import { useEffect, useState } from 'react'
import { Modal, copyText } from './ui'
import { Icon } from './Icon'
import { CLAUDE_URL } from '../lib/claude'

/**
 * Preguntar a Claude con la cuenta del usuario, en 3 pasos claros.
 * La web de Claude no acepta recibir la pregunta ya escrita, así que hay que copiar y pegar.
 */
const EVT = 'aitors:ask-claude'
export function openAskClaude(prompt: string) { window.dispatchEvent(new CustomEvent(EVT, { detail: prompt })) }

const isTouch = () => typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches

export function AskClaudeHost() {
  const [prompt, setPrompt] = useState<string | null>(null)
  const [copied, setCopied] = useState<'no' | 'ok' | 'fail'>('no')
  useEffect(() => {
    const on = (e: Event) => { setPrompt((e as CustomEvent<string>).detail); setCopied('no') }
    window.addEventListener(EVT, on)
    return () => window.removeEventListener(EVT, on)
  }, [])
  if (prompt === null) return null
  const copy = async () => setCopied((await copyText(prompt)) ? 'ok' : 'fail')
  const paste = isTouch() ? 'mantén el dedo pulsado en la caja de texto y elige «Pegar»' : 'haz clic en la caja de texto y pulsa Ctrl + V (en Mac, Cmd + V)'
  return (
    <Modal title="Preguntar a Claude" onClose={() => setPrompt(null)}>
      <ol className="ask-steps">
        <li>
          <b>Copia tu pregunta.</b>
          <div className="row mt-s">
            <button className={'btn ' + (copied === 'ok' ? '' : 'primary')} onClick={copy} autoFocus><Icon name={copied === 'ok' ? 'check' : 'copy'} /> {copied === 'ok' ? 'Copiada' : 'Copiar pregunta'}</button>
            {copied === 'fail' && <span className="small neg">No se pudo copiar: selecciona el texto de abajo y cópialo a mano.</span>}
          </div>
        </li>
        <li>
          <b>Abre Claude.</b>
          <div className="row mt-s"><a className={'btn ' + (copied === 'ok' ? 'primary' : '')} href={CLAUDE_URL} target="_blank" rel="noopener noreferrer"><Icon name="external" /> Abrir Claude</a></div>
        </li>
        <li><b>Pega y envía.</b> En Claude, {paste}. Después pulsa enviar.</li>
      </ol>
      <details className="mt-s">
        <summary className="small muted" style={{ cursor: 'pointer' }}>Ver la pregunta que se copia</summary>
        <textarea readOnly rows={8} value={prompt} style={{ width: '100%', marginTop: 8 }} onFocus={e => e.currentTarget.select()} />
      </details>
    </Modal>
  )
}
