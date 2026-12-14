import { useEffect, useRef, useState } from 'react'
import type { Checkin, Emotion } from '../lib/types'
import { uid } from '../lib/format'
import { href } from '../lib/router'
import { Icon } from './Icon'

/**
 * Charla diaria: el chequeo emocional en forma de conversación, una pregunta cada vez,
 * con botones rápidos y respuestas escritas breves (petición del usuario, 14-dic-2026).
 * Las respuestas se guardan como un chequeo normal, así el historial y el panel siguen funcionando.
 */

type Field = 'mood' | 'sleep' | 'stress' | 'energy' | 'emotions' | 'mind' | 'block' | 'goal' | 'plan'
interface Chip { label: string; value?: number; text?: string }
interface Step {
  field: Field
  ask: string
  chips?: Chip[]
  multi?: Emotion[]
  text?: string // placeholder: admite respuesta escrita
  optional?: boolean
  ack?: (a: Answer) => string
}
interface Answer { value?: number; text?: string; emotions?: Emotion[] }

const EMO: Record<Emotion, string> = { calma: 'Calma', confianza: 'Confianza', ilusion: 'Ilusión', aburrimiento: 'Aburrimiento', ansiedad: 'Ansiedad', miedo: 'Miedo', frustracion: 'Frustración', euforia: 'Euforia', impaciencia: 'Impaciencia', 'ganas de recuperar': 'Ganas de recuperar', cansancio: 'Cansancio' }

export const TALK: Step[] = [
  { field: 'mood', ask: '¡Hola! Antes de nada: ¿cómo te encuentras hoy?', chips: [{ label: '😄 Genial', value: 5 }, { label: '🙂 Bien', value: 4 }, { label: '😐 Regular', value: 3 }, { label: '🙁 Mal', value: 2 }, { label: '😞 Fatal', value: 1 }],
    ack: a => (a.value ?? 3) >= 4 ? '¡Me alegro! Vamos a aprovecharlo.' : (a.value ?? 3) === 3 ? 'Vale, un día normal. Nos vale.' : 'Gracias por ser sincero. Hoy iremos con calma.' },
  { field: 'sleep', ask: '¿Qué tal has dormido?', chips: [{ label: 'Muy bien', value: 5 }, { label: 'Bien', value: 4 }, { label: 'Regular', value: 3 }, { label: 'Poco', value: 2 }, { label: 'Casi nada', value: 1 }],
    ack: a => (a.value ?? 3) <= 2 ? 'Dormir poco afecta mucho a las decisiones. Lo tendremos en cuenta.' : 'Bien, el descanso cuenta más de lo que parece.' },
  { field: 'stress', ask: '¿Y de estrés, cómo vas?', chips: [{ label: 'Nada', value: 1 }, { label: 'Un poco', value: 2 }, { label: 'Normal', value: 3 }, { label: 'Bastante', value: 4 }, { label: 'Mucho', value: 5 }],
    ack: a => (a.value ?? 3) >= 4 ? 'Apuntado. Con estrés alto es fácil saltarse las reglas.' : 'Perfecto.' },
  { field: 'energy', ask: '¿Cómo tienes la cabeza para concentrarte?', chips: [{ label: 'Con ganas y centrado', value: 4 }, { label: 'Normal', value: 3 }, { label: 'Cansado o disperso', value: 2 }] },
  { field: 'emotions', ask: '¿Alguna de estas palabras te describe ahora mismo? Puedes marcar varias, o ninguna.', multi: ['calma', 'confianza', 'ilusion', 'aburrimiento', 'ansiedad', 'miedo', 'frustracion', 'euforia', 'impaciencia', 'ganas de recuperar', 'cansancio'],
    ack: a => a.emotions?.some(e => e === 'ganas de recuperar' || e === 'frustracion' || e === 'euforia') ? 'Gracias. Esas emociones son las que más empujan a operar por impulso; vamos a tenerlo presente.' : 'Gracias por contarlo.' },
  { field: 'mind', ask: '¿Qué te ronda la cabeza hoy? Una frase basta.', text: 'Por ejemplo: el trabajo, una operación de ayer, nada en especial…', optional: true },
  { field: 'block', ask: '¿Qué te está frenando ahora mismo para avanzar?', text: 'Escríbelo con tus palabras…', optional: true,
    chips: [{ label: 'Miedo a perder', text: 'Miedo a perder' }, { label: 'Falta de tiempo', text: 'Falta de tiempo' }, { label: 'Hay algo que no entiendo', text: 'Hay algo que no entiendo' }, { label: 'Nada, voy bien', text: 'Nada, voy bien' }],
    ack: a => /no entiendo/i.test(a.text ?? '') ? 'Normal al principio. Apúntalo y pregúntalo en el tutor; para eso está.' : /tiempo/i.test(a.text ?? '') ? 'Con 20 minutos bien aprovechados ya avanzas. Mejor poco y constante.' : /miedo/i.test(a.text ?? '') ? 'Tener respeto al riesgo es bueno. Por eso empezamos con dinero de práctica.' : 'Entendido.' },
  { field: 'goal', ask: '¿Qué quieres conseguir hoy?', text: 'Por ejemplo: terminar una lección, repasar las tarjetas…', optional: true,
    chips: [{ label: 'Terminar una lección', text: 'Terminar una lección' }, { label: 'Repasar', text: 'Repasar lo aprendido' }, { label: 'Practicar con las calculadoras', text: 'Practicar con las calculadoras' }] },
  { field: 'plan', ask: 'Última: si hoy algo sale mal, ¿qué vas a hacer?', text: 'Tu respuesta…', optional: true,
    chips: [{ label: 'Parar y respirar', text: 'Parar y respirar' }, { label: 'Apuntarlo en el diario', text: 'Apuntarlo en el diario' }, { label: 'Seguir mi plan', text: 'Seguir mi plan sin cambiar nada' }] },
]

interface Msg { from: 'bot' | 'me'; text: string }

export function DailyTalk({ onDone, intro }: { onDone: (c: Checkin) => void; intro?: string }) {
  const [i, setI] = useState(0)
  const [log, setLog] = useState<Msg[]>(() => [...(intro ? [{ from: 'bot' as const, text: intro }] : []), { from: 'bot', text: TALK[0].ask }])
  const [answers, setAnswers] = useState<Partial<Record<Field, Answer>>>({})
  const [draft, setDraft] = useState('')
  const [picked, setPicked] = useState<Emotion[]>([])
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [log])

  const step = TALK[i] as Step | undefined

  const answer = (a: Answer, shown: string) => {
    if (!step) return
    const next = { ...answers, [step.field]: a }
    setAnswers(next)
    const msgs: Msg[] = [{ from: 'me', text: shown }]
    const ack = step.ack?.(a)
    if (ack) msgs.push({ from: 'bot', text: ack })
    const n = i + 1
    if (n < TALK.length) msgs.push({ from: 'bot', text: TALK[n].ask })
    else msgs.push({ from: 'bot', text: '¡Gracias por contármelo! Te dejo mi consejo para hoy.' })
    setLog(l => [...l, ...msgs])
    setI(n); setDraft(''); setPicked([])
    if (n >= TALK.length) finish(next)
  }

  const finish = (a: Partial<Record<Field, Answer>>) => {
    const v = (f: Field, d: number) => a[f]?.value ?? d
    const lines = [
      a.mood?.text && `Cómo estoy: ${a.mood.text}`,
      a.mind?.text && `Me ronda la cabeza: ${a.mind.text}`,
      a.block?.text && `Me frena: ${a.block.text}`,
      a.goal?.text && `Objetivo de hoy: ${a.goal.text}`,
      a.plan?.text && `Si algo sale mal: ${a.plan.text}`,
    ].filter(Boolean)
    const energy = v('energy', 3)
    const base = { sleep: v('sleep', 3), stress: v('stress', 3), mood: v('mood', 3), energy, focus: energy, emotions: a.emotions?.emotions ?? [], note: lines.join('\n') }
    const c: Checkin = { id: uid('c'), date: new Date().toISOString(), ...base, advice: 'ok' }
    onDone(c)
  }

  const sendText = () => { const t = draft.trim(); if (t) answer({ text: t.slice(0, 280) }, t.slice(0, 280)) }

  return (
    <div className="card talk">
      <div className="talk-log" aria-live="polite">
        {log.map((m, k) => <div key={k} className={'bubble ' + m.from}>{m.text}</div>)}
        <div ref={end} />
      </div>
      {step && (
        <div className="talk-input stack">
          {step.chips && <div className="row">{step.chips.map(c => (
            <button key={c.label} className="chip" onClick={() => c.value !== undefined ? answer({ value: c.value }, c.label) : setDraft(c.text ?? c.label)}>{c.label}</button>
          ))}</div>}
          {step.multi && <>
            <div className="row">{step.multi.map(e => <button key={e} className="chip" aria-pressed={picked.includes(e)} onClick={() => setPicked(p => p.includes(e) ? p.filter(x => x !== e) : [...p, e])}>{EMO[e]}</button>)}</div>
            <div className="row"><button className="btn primary sm" onClick={() => answer({ emotions: picked }, picked.length ? picked.map(e => EMO[e]).join(', ') : 'Ninguna en especial')}>Listo</button></div>
          </>}
          {step.text && (
            <form className="row" onSubmit={e => { e.preventDefault(); sendText() }}>
              <input className="input" style={{ flex: 1, minWidth: 0 }} maxLength={280} placeholder={step.text} value={draft} onChange={e => setDraft(e.target.value)} aria-label="Tu respuesta" autoFocus />
              <button className="btn primary sm" type="submit" disabled={!draft.trim()}><Icon name="play" /> Enviar</button>
              {step.optional && <button className="btn ghost sm" type="button" onClick={() => answer({}, 'Prefiero no contestar')}>Saltar</button>}
            </form>
          )}
          <div className="xs muted">Pregunta {i + 1} de {TALK.length} · Solo lo ves tú; se guarda en este navegador.</div>
        </div>
      )}
      {!step && <p className="small muted" style={{ margin: 0 }}>Guardado en tu <a href={href('/psicologia/historial')}>diario emocional</a>.</p>}
    </div>
  )
}
