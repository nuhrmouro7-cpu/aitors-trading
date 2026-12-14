/**
 * Cliente del chat con Claude. La web nunca ve la clave de Anthropic: habla con
 * el servidor de Cloudflare (worker/aitors-chat.js), que sí la guarda.
 */
import { useSyncExternalStore } from 'react'

/** Dirección del servidor, una vez desplegado. Se puede cambiar en Configuración. */
export const DEFAULT_CHAT_ENDPOINT = ''

const K_URL = 'aitors:chat-endpoint'
const K_CODE = 'aitors:chat-code'
const listeners = new Set<() => void>()

export function chatConfig() {
  return {
    endpoint: (localStorage.getItem(K_URL) || DEFAULT_CHAT_ENDPOINT).trim(),
    code: localStorage.getItem(K_CODE) || '',
  }
}
export function setChatConfig(endpoint: string, code: string) {
  localStorage.setItem(K_URL, endpoint.trim())
  localStorage.setItem(K_CODE, code)
  listeners.forEach(l => l())
}
export function useChatReady(): boolean {
  return useSyncExternalStore(cb => { listeners.add(cb); return () => { listeners.delete(cb) } }, () => { const c = chatConfig(); return !!(c.endpoint && c.code) })
}

export interface ChatMsg { role: 'user' | 'assistant'; content: string }

export interface SSEEvent { type: string; [k: string]: unknown }

/** Separa un trozo del flujo SSE en eventos completos y devuelve lo que sobra. */
export function parseSSE(buffer: string): { events: SSEEvent[]; rest: string } {
  const events: SSEEvent[] = []
  const blocks = buffer.split(/\r?\n\r?\n/)
  const rest = blocks.pop() ?? ''
  for (const b of blocks) {
    const data = b.split(/\r?\n/).filter(l => l.startsWith('data:')).map(l => l.slice(5).trimStart()).join('\n')
    if (!data) continue
    try { events.push(JSON.parse(data)) } catch { /* trozo no JSON: se ignora */ }
  }
  return { events, rest }
}

/** Texto que aporta un evento del flujo de Claude (solo deltas de texto). */
export function textOf(e: SSEEvent): string {
  if (e.type !== 'content_block_delta') return ''
  const d = e.delta as { type?: string; text?: string } | undefined
  return d?.type === 'text_delta' && d.text ? d.text : ''
}

export async function streamChat(opts: { messages: ChatMsg[]; context: string; signal?: AbortSignal; onText: (t: string) => void }): Promise<void> {
  const { endpoint, code } = chatConfig()
  if (!endpoint || !code) throw new Error('El chat no está activado todavía.')
  let res: Response
  try {
    res = await fetch(endpoint, {
      method: 'POST', signal: opts.signal,
      headers: { 'Content-Type': 'application/json', 'X-Access-Code': code },
      body: JSON.stringify({ messages: opts.messages, context: opts.context }),
    })
  } catch (e) {
    if ((e as Error).name === 'AbortError') return
    throw new Error('No hay conexión con el servidor del chat.')
  }
  if (!res.ok || !res.body) {
    const j = await res.json().catch(() => ({})) as { error?: string }
    throw new Error(j.error || `Error ${res.status} del servidor del chat.`)
  }
  const reader = res.body.getReader()
  const dec = new TextDecoder()
  let buf = ''
  for (;;) {
    const { done, value } = await reader.read()
    if (done) break
    buf += dec.decode(value, { stream: true })
    const { events, rest } = parseSSE(buf)
    buf = rest
    for (const e of events) {
      const t = textOf(e); if (t) opts.onText(t)
      if (e.type === 'error') throw new Error('Claude ha devuelto un error. Prueba otra vez.')
      if (e.type === 'message_delta' && (e.delta as { stop_reason?: string })?.stop_reason === 'refusal') opts.onText('\n\n_(No puedo ayudar con esa petición. Prueba a formularla de otra manera.)_')
    }
  }
}
