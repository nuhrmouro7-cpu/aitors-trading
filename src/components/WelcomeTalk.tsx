import { useEffect, useRef, useState } from 'react'
import type { StudyProgram, WeekDay } from '../lib/types'
import { WEEK_DAYS } from '../lib/program'
import { Icon } from './Icon'

/**
 * Charla de bienvenida: el profesor pregunta por sus metas, su tiempo y lo que le preocupa,
 * y con eso se monta su programa personal (petición del usuario, 14-dic-2026).
 */

type Field = 'name' | 'why' | 'goal' | 'success' | 'experience' | 'days' | 'minutes' | 'slot' | 'markets' | 'worry' | 'ifSkip'
interface Chip { label: string; text?: string; value?: number }
interface Step {
  field: Field
  ask: (a: Answers) => string
  chips?: Chip[]
  /** Los chips rellenan la caja de texto en vez de enviar directamente. */
  chipsFill?: boolean
  multi?: string[]
  text?: string
  optional?: boolean
  ack?: (a: Answers) => string | undefined
}
type Answers = Partial<Record<Field, { text?: string; value?: number; list?: string[] }>>

const MARKETS = ['Acciones', 'Índices y ETF', 'Divisas', 'Materias primas', 'Criptomonedas', 'Aún no lo sé']

const STEPS: Step[] = [
  { field: 'name', ask: () => '¡Hola! Soy tu profesor en Aitors Trading. Antes de empezar quiero conocerte un poco para prepararte un programa a tu medida. ¿Cómo quieres que te llame?', text: 'Tu nombre…' },
  { field: 'why', ask: a => `Encantado, ${a.name?.text ?? ''}. Cuéntame: ¿por qué quieres aprender trading?`, text: 'Con tus palabras…', chipsFill: true,
    chips: [{ label: 'Entender cómo funciona el dinero', text: 'Quiero entender cómo funcionan los mercados y el dinero' }, { label: 'Tener un ingreso extra algún día', text: 'Me gustaría tener un ingreso extra algún día' }, { label: 'Invertir mis ahorros con cabeza', text: 'Quiero invertir mis ahorros con cabeza' }, { label: 'Me llama la atención', text: 'Me llama la atención y quiero aprender' }],
    ack: a => /ingreso|dinero|ganar/i.test(a.why?.text ?? '') ? 'Es un motivo muy común. Te seré sincero: lo primero es aprender a no perder; las ganancias, si llegan, vienen después.' : 'Buen motivo para empezar.' },
  { field: 'goal', ask: () => 'Y en estos meses de curso, ¿qué te gustaría haber conseguido al terminar?', text: 'Tu meta…', chipsFill: true,
    chips: [{ label: 'Entender los mercados', text: 'Entender bien cómo funcionan los mercados' }, { label: 'Operar con mi propio plan', text: 'Operar con mi propio plan en la cuenta de práctica' }, { label: 'Controlar el riesgo y las emociones', text: 'Saber controlar el riesgo y mis emociones' }],
    ack: () => 'Apuntado. Esta va a ser tu meta y te la recordaré de vez en cuando.' },
  { field: 'success', ask: () => '¿Cómo sabrás que lo has conseguido? Algo que se pueda ver o medir.', text: 'Por ejemplo: aprobar todos los exámenes, 50 operaciones de práctica siguiendo mi plan…', optional: true, chipsFill: true,
    chips: [{ label: 'Aprobar todos los exámenes', text: 'Aprobar todos los exámenes del curso' }, { label: '50 operaciones siguiendo mi plan', text: 'Hacer 50 operaciones de práctica cumpliendo mi plan' }] },
  { field: 'experience', ask: () => '¿Has tenido algo que ver con la bolsa o el trading antes?',
    chips: [{ label: 'Nada, empiezo de cero', text: 'Empiezo de cero' }, { label: 'He visto algún vídeo', text: 'He visto algún vídeo o leído algo' }, { label: 'He probado alguna vez', text: 'He operado alguna vez' }],
    ack: a => /cero/i.test(a.experience?.text ?? '') ? 'Perfecto, el curso está pensado justo para eso.' : 'Bien, te sonarán algunas cosas. Igualmente iremos paso a paso.' },
  { field: 'days', ask: () => '¿Qué días de la semana puedes estudiar? Marca los que quieras.', multi: WEEK_DAYS.map(d => d.id),
    ack: a => (a.days?.list?.length ?? 0) >= 6 ? 'Muchos días. Recuerda que descansar también cuenta.' : 'Genial, mejor pocos días y constante que muchos y dejarlo.' },
  { field: 'minutes', ask: () => '¿Cuánto tiempo puedes dedicar esos días?',
    chips: [{ label: '15 min', value: 15 }, { label: '20 min', value: 20 }, { label: '30 min', value: 30 }, { label: '45 min', value: 45 }, { label: '1 hora', value: 60 }] },
  { field: 'slot', ask: () => '¿A qué hora te viene mejor?',
    chips: [{ label: 'Por la mañana', text: 'mañana' }, { label: 'A mediodía', text: 'mediodía' }, { label: 'Por la tarde', text: 'tarde' }, { label: 'Por la noche', text: 'noche' }] },
  { field: 'markets', ask: () => '¿Qué mercados te llaman más la atención? Puedes marcar varios.', multi: MARKETS,
    ack: a => a.markets?.list?.includes('Criptomonedas') ? 'Apuntado. Las criptos tienen su propia lección, con sus riesgos bien explicados.' : 'Apuntado. Te marcaré las lecciones de esos mercados.' },
  { field: 'worry', ask: () => '¿Hay algo que te preocupe o que creas que te puede frenar?', text: 'Escríbelo con tus palabras…', optional: true, chipsFill: true,
    chips: [{ label: 'Perder dinero', text: 'Me da miedo perder dinero' }, { label: 'Las matemáticas', text: 'Me cuestan las matemáticas' }, { label: 'La falta de tiempo', text: 'Tengo poco tiempo' }, { label: 'No ser constante', text: 'Me cuesta ser constante' }],
    ack: a => {
      const t = a.worry?.text ?? ''
      if (/perder/i.test(t)) return 'Es sano tenerle respeto. Todo el curso se hace con dinero de práctica, y lo primero que verás es cómo limitar las pérdidas.'
      if (/matem/i.test(t)) return 'Tranquilo: las cuentas son sencillas y la web las hace por ti con las calculadoras.'
      if (/tiempo/i.test(t)) return 'Con tu horario he calculado un ritmo realista. Mejor poco y seguido.'
      if (/constan/i.test(t)) return 'Por eso te dejaré cada semana las lecciones que tocan, para que no tengas que pensar.'
      return t ? 'Gracias por contármelo. Lo tendré en cuenta.' : undefined
    } },
  { field: 'ifSkip', ask: () => 'Última: si un día no puedes estudiar, ¿qué harás?',
    chips: [{ label: 'Lo recupero otro día de la semana', text: 'Lo recupero otro día de la semana' }, { label: 'Sigo al día siguiente sin agobiarme', text: 'Sigo al día siguiente sin agobiarme' }, { label: 'Hago al menos 5 minutos de repaso', text: 'Hago al menos 5 minutos de repaso' }] },
]

interface Msg { from: 'bot' | 'me'; text: string }

export function WelcomeTalk({ defaultName, onDone }: { defaultName: string; onDone: (name: string, p: StudyProgram) => void }) {
  const [i, setI] = useState(0)
  const [answers, setAnswers] = useState<Answers>({})
  const [log, setLog] = useState<Msg[]>([{ from: 'bot', text: STEPS[0].ask({}) }])
  const [draft, setDraft] = useState(defaultName)
  const [picked, setPicked] = useState<string[]>([])
  const end = useRef<HTMLDivElement>(null)
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [log])
  const step = STEPS[i] as Step | undefined

  const answer = (v: { text?: string; value?: number; list?: string[] }, shown: string) => {
    if (!step) return
    const next = { ...answers, [step.field]: v }
    setAnswers(next)
    const msgs: Msg[] = [{ from: 'me', text: shown }]
    const ack = step.ack?.(next)
    if (ack) msgs.push({ from: 'bot', text: ack })
    const n = i + 1
    if (n < STEPS.length) msgs.push({ from: 'bot', text: STEPS[n].ask(next) })
    else msgs.push({ from: 'bot', text: `¡Gracias, ${next.name?.text ?? ''}! Con todo esto te he preparado tu programa. Lo tienes justo debajo.` })
    setLog(l => [...l, ...msgs])
    setI(n); setDraft(''); setPicked([])
    if (n >= STEPS.length) {
      const now = new Date().toISOString()
      const days = (next.days?.list ?? []) as WeekDay[]
      onDone((next.name?.text ?? defaultName).trim() || defaultName, {
        createdAt: now, updatedAt: now,
        why: next.why?.text ?? '', goal: next.goal?.text ?? '', success: next.success?.text ?? '',
        experience: next.experience?.text ?? '', days: days.length ? days : ['L', 'X', 'V'],
        minutesPerDay: next.minutes?.value ?? 30, timeSlot: next.slot?.text ?? 'tarde',
        markets: (next.markets?.list ?? []).filter(m => m !== 'Aún no lo sé'), worry: next.worry?.text ?? '', ifSkip: next.ifSkip?.text ?? '',
      })
    }
  }

  const sendText = () => { const t = draft.trim(); if (t) answer({ text: t.slice(0, 280) }, t.slice(0, 280)) }
  const label = (v: string) => WEEK_DAYS.find(d => d.id === v)?.short ?? v

  return (
    <div className="card talk">
      <div className="talk-log" aria-live="polite">
        {log.map((m, k) => <div key={k} className={'bubble ' + m.from}>{m.text}</div>)}
        <div ref={end} />
      </div>
      {step && (
        <div className="talk-input stack">
          {step.chips && <div className="row">{step.chips.map(c => (
            <button key={c.label} className="chip" onClick={() => step.chipsFill ? setDraft(c.text ?? c.label) : answer({ value: c.value, text: c.text }, c.label)}>{c.label}</button>
          ))}</div>}
          {step.multi && <>
            <div className="row">{step.multi.map(e => <button key={e} className="chip" aria-pressed={picked.includes(e)} onClick={() => setPicked(p => p.includes(e) ? p.filter(x => x !== e) : [...p, e])}>{label(e)}</button>)}</div>
            <div className="row"><button className="btn primary sm" disabled={step.field === 'days' && picked.length === 0} onClick={() => answer({ list: picked }, picked.length ? picked.map(label).join(', ') : 'Ninguno en especial')}>Listo</button></div>
          </>}
          {step.text && (
            <form className="row" onSubmit={e => { e.preventDefault(); sendText() }}>
              <input className="input" style={{ flex: 1, minWidth: 0 }} maxLength={280} placeholder={step.text} value={draft} onChange={e => setDraft(e.target.value)} aria-label="Tu respuesta" autoFocus />
              <button className="btn primary sm" type="submit" disabled={!draft.trim()}><Icon name="play" /> Enviar</button>
              {step.optional && <button className="btn ghost sm" type="button" onClick={() => answer({}, 'Prefiero no contestar')}>Saltar</button>}
            </form>
          )}
          <div className="xs muted">Pregunta {i + 1} de {STEPS.length} · Se guarda solo en este navegador.</div>
        </div>
      )}
    </div>
  )
}
