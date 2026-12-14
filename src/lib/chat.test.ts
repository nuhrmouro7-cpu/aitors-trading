import { describe, expect, it } from 'vitest'
import { parseSSE, textOf } from './chat'

describe('flujo SSE del chat', () => {
  it('extrae eventos completos y guarda el resto', () => {
    const raw = 'event: content_block_delta\ndata: {"type":"content_block_delta","index":0,"delta":{"type":"text_delta","text":"Hola"}}\n\nevent: ping\ndata: {"type":"ping"}\n\nevent: content_block_delta\ndata: {"type":"content_bl'
    const { events, rest } = parseSSE(raw)
    expect(events).toHaveLength(2)
    expect(events.map(textOf).join('')).toBe('Hola')
    expect(rest.startsWith('event: content_block_delta')).toBe(true)
  })
  it('ignora deltas que no son de texto', () => {
    expect(textOf({ type: 'content_block_delta', delta: { type: 'thinking_delta', thinking: 'x' } })).toBe('')
    expect(textOf({ type: 'message_stop' })).toBe('')
  })
})
