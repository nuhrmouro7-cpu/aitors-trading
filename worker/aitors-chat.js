/**
 * Aitors Trading · servidor del chat con Claude (Cloudflare Worker).
 *
 * Por qué existe: la clave de Anthropic NUNCA puede ir en la web (es pública).
 * Este pequeño servidor gratuito guarda la clave como secreto, comprueba el
 * código de acceso de Aitor y reenvía la pregunta a Claude.
 *
 * Se pega tal cual en el editor de Cloudflare (sin instalar nada), por eso usa
 * fetch directamente en lugar del SDK oficial, que necesitaría empaquetado.
 *
 * Secretos que hay que crear en Cloudflare (Settings → Variables and Secrets):
 *   ANTHROPIC_API_KEY  → la clave de console.anthropic.com
 *   ACCESS_CODE        → una contraseña que solo sepáis vosotros
 * Variable opcional:
 *   ALLOWED_ORIGIN     → https://nuhrmouro7-cpu.github.io (valor por defecto)
 */

const MODEL = 'claude-opus-5-5'
const MAX_TURNS = 40          // mensajes por conversación
const MAX_CHARS = 4000        // caracteres por mensaje
const MAX_CONTEXT = 8000      // caracteres de contexto de la web

const SYSTEM = `Eres el profesor de Aitors Trading, una academia privada de trading para Aitor, que empieza desde cero.
Cómo hablas:
- Español de España, tono cercano y normal, como un buen profesor particular. Sin infantilizar.
- Pocos tecnicismos. La primera vez que uses un concepto, explícalo entre paréntesis en pocas palabras.
- Respuestas cortas (unas 150 palabras salvo que pida más). Usa ejemplos con números sencillos.
- Si encaja, termina con una pregunta corta para comprobar que lo ha entendido.
Reglas que no se rompen:
- Es formación con dinero de práctica. Nunca des señales de compra o venta ni recomiendes operaciones concretas con dinero real.
- Nunca prometas ni sugieras rentabilidades. No inventes precios, noticias, estadísticas ni fuentes; si no lo sabes, dilo.
- Prioriza la gestión del riesgo y la psicología.
- Si Aitor muestra señales de malestar serio, ansiedad fuerte o conducta de juego, para la parte de trading, sé amable y anímale a hablar con alguien de confianza o un profesional.
- Si el contexto indica que está en un examen, no des las respuestas: explica solo conceptos generales.`

export default {
  async fetch(request, env) {
    const allowed = env.ALLOWED_ORIGIN || 'https://nuhrmouro7-cpu.github.io'
    const cors = {
      'Access-Control-Allow-Origin': allowed,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Access-Code',
      'Access-Control-Max-Age': '86400',
      Vary: 'Origin',
    }
    const json = (body, status) => new Response(JSON.stringify(body), { status, headers: { ...cors, 'Content-Type': 'application/json' } })

    if (request.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors })
    if (request.method !== 'POST') return json({ error: 'Solo se admite POST.' }, 405)
    if (request.headers.get('Origin') !== allowed) return json({ error: 'Origen no permitido.' }, 403)
    if (!env.ANTHROPIC_API_KEY || !env.ACCESS_CODE) return json({ error: 'El servidor no está configurado (faltan secretos).' }, 500)
    if (request.headers.get('X-Access-Code') !== env.ACCESS_CODE) return json({ error: 'Código de acceso incorrecto.' }, 401)

    let body
    try { body = await request.json() } catch { return json({ error: 'Petición no válida.' }, 400) }
    const messages = Array.isArray(body.messages) ? body.messages : []
    const context = typeof body.context === 'string' ? body.context.slice(0, MAX_CONTEXT) : ''
    const valid = messages.length > 0 && messages.length <= MAX_TURNS && messages.every((m, i) =>
      m && (m.role === (i % 2 === 0 ? 'user' : 'assistant')) && typeof m.content === 'string' && m.content.length > 0 && m.content.length <= MAX_CHARS)
    if (!valid || messages[messages.length - 1].role !== 'user') return json({ error: 'Conversación no válida.' }, 400)

    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'x-api-key': env.ANTHROPIC_API_KEY,
        'anthropic-version': '2026-10-21',
        'anthropic-beta': 'server-side-fallback-2026-07-01',
        'content-type': 'application/json',
      },
      body: JSON.stringify({
        model: MODEL,
        max_tokens: 4000,
        stream: true,
        output_config: { effort: 'low' },
        fallbacks: 'default',
        system: context ? `${SYSTEM}\n\nContexto de la web (autorizado por Aitor):\n${context}` : SYSTEM,
        messages: messages.map(m => ({ role: m.role, content: m.content })),
      }),
    })

    if (!upstream.ok || !upstream.body) {
      const status = upstream.status
      const msg = status === 401 ? 'La clave de Anthropic no es válida.'
        : status === 429 ? 'Demasiadas preguntas seguidas o límite de gasto alcanzado. Prueba en un rato.'
        : status === 529 || status >= 500 ? 'Claude está saturado ahora mismo. Prueba en un minuto.'
        : 'No se pudo contactar con Claude.'
      return json({ error: msg }, status === 401 ? 502 : status)
    }
    return new Response(upstream.body, { headers: { ...cors, 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache' } })
  },
}
