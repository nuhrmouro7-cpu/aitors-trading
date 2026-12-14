import { fmtScore, grade10 } from '../lib/grade'
import { useState } from 'react'
import { setState, useStore } from '../lib/store'
import { PageHead, toast, Empty } from '../components/ui'
import { Icon } from '../components/Icon'
import { QUESTION_BANK } from '../data/academy'
import type { OnboardingResult } from '../lib/types'
import { date } from '../lib/format'
import { href, navigate } from '../lib/router'
import { usePageContext } from '../lib/pageContext'

const LEVEL_TEXT: Record<OnboardingResult['level'], string> = {
  inicial: 'Empiezas desde cero: seguiremos la ruta completa, sin saltos, empezando por psicología y gestión de riesgos.',
  basico: 'Tienes algunas bases. Sigue la ruta recomendada; podrás repasar rápido las lecciones de fundamentos que ya dominas usando sus preguntas de comprobación.',
  intermedio: 'Dominas los conceptos básicos evaluados. Aun así, completa psicología y riesgo: son la prioridad del programa. Después puedes avanzar más rápido por los fundamentos.',
}

export function ProfilePage() {
  usePageContext({ section: 'Mi perfil' })
  const profile = useStore(s => s.profile)
  const [name, setName] = useState(profile.name)
  const [bio, setBio] = useState(profile.bio)
  const o = profile.onboarding
  return (
    <div>
      <PageHead eyebrow="General" title="Mi perfil">Tus datos se guardan solo en este navegador.</PageHead>
      <div className="grid g2">
        <div className="card stack">
          <h2>Datos</h2>
          <label className="field">Nombre<input value={name} onChange={e => setName(e.target.value)} maxLength={40} /></label>
          <label className="field">Sobre mí / mis objetivos de aprendizaje<textarea value={bio} onChange={e => setBio(e.target.value)} rows={4} placeholder="Qué quiero aprender, cuánto tiempo puedo dedicar…" /></label>
          <div className="row">
            <button className="btn primary" disabled={!name.trim()} onClick={() => { setState(s => ({ ...s, profile: { ...s.profile, name: name.trim(), bio } })); toast('Perfil guardado') }}>Guardar</button>
            <span className="xs muted">Miembro desde {date(profile.createdAt)}</span>
          </div>
        </div>
        <div className="card stack">
          <div className="card-head"><h2>Evaluación inicial</h2>{o && <span className="badge green">Hecha el {date(o.date)}</span>}</div>
          {o ? (
            <>
              <div className="grid g2 small">
                <div><div className="muted">Nivel estimado</div><b style={{ textTransform: 'capitalize' }}>{o.level}</b></div>
                <div><div className="muted">Preguntas de conocimiento</div><b>{fmtScore(grade10(Math.round(o.knowledgeScore * 1000), 1000).score)}/10 · {grade10(Math.round(o.knowledgeScore * 1000), 1000).label}</b></div>
                <div><div className="muted">Experiencia declarada</div><b style={{ textTransform: 'capitalize' }}>{o.experience}</b></div>
                <div><div className="muted">Tiempo disponible</div><b>{o.hoursPerWeek} h/semana</b></div>
              </div>
              <div className="callout small"><p>{LEVEL_TEXT[o.level]}</p></div>
              {o.goals.length > 0 && <p className="small"><b>Objetivos:</b> {o.goals.join(' · ')}</p>}
              {o.difficulties && <p className="small"><b>Dificultades:</b> {o.difficulties}</p>}
              <a className="btn" href={href('/evaluacion-inicial')}>Repetir la evaluación</a>
            </>
          ) : (
            <Empty icon="target" title="Aún no has hecho la evaluación" action={<a className="btn primary" href={href('/evaluacion-inicial')}>Empezar (5 min)</a>}>
              Sirve para personalizar la ruta. No es un examen y no hay respuestas "malas".
            </Empty>
          )}
        </div>
      </div>
    </div>
  )
}

const KNOWLEDGE_IDS = ['q-f5-1', 'q-r1-2', 'q-psi1-1', 'q-f9-4', 'q-f11-2', 'q-r5-2', 'q-f3-1', 'q-psi6-1']
const GOALS = ['Entender cómo funcionan los mercados', 'Aprender a gestionar el riesgo', 'Mejorar mi disciplina', 'Invertir a largo plazo', 'Hacer trading activo', 'Investigar estrategias con datos', 'Aprender a programar indicadores']
const MARKETS = ['Acciones', 'ETFs', 'Índices', 'Forex', 'Criptomonedas', 'Materias primas', 'Futuros', 'Opciones', 'CFDs', 'Bonos']
const TOOLS = ['TradingView', 'Plataforma de un bróker', 'Excel / hojas de cálculo', 'Python', 'Ninguna']

export function OnboardingPage() {
  usePageContext({ section: 'Evaluación inicial' })
  const qs = KNOWLEDGE_IDS.map(id => QUESTION_BANK.find(q => q.id === id)!).filter(Boolean)
  const [step, setStep] = useState(0)
  const [experience, setExperience] = useState<OnboardingResult['experience']>('ninguna')
  const [hours, setHours] = useState(5)
  const [goals, setGoals] = useState<string[]>([])
  const [math, setMath] = useState<OnboardingResult['math']>(3)
  const [charts, setCharts] = useState<OnboardingResult['charts']>(1)
  const [markets, setMarkets] = useState<string[]>([])
  const [tools, setTools] = useState<string[]>([])
  const [difficulties, setDifficulties] = useState('')
  const [answers, setAnswers] = useState<Record<string, number | boolean | 'nose'>>({})

  const toggle = (arr: string[], set: (v: string[]) => void, v: string) => set(arr.includes(v) ? arr.filter(x => x !== v) : [...arr, v])
  const steps = ['Experiencia y tiempo', 'Objetivos', 'Conocimientos previos', 'Preguntas rápidas']

  function finish() {
    const correct = qs.filter(q => answers[q.id] !== undefined && answers[q.id] !== 'nose' && answers[q.id] === q.answer).length
    const score = qs.length ? correct / qs.length : 0
    const level: OnboardingResult['level'] = score >= 0.85 && experience !== 'ninguna' ? 'intermedio' : score >= 0.5 ? 'basico' : 'inicial'
    const result: OnboardingResult = { date: new Date().toISOString(), experience, hoursPerWeek: hours, goals, math, charts, markets, tools, difficulties, knowledgeScore: score, level }
    setState(s => ({ ...s, profile: { ...s.profile, onboarding: result } }))
    toast('Evaluación guardada. Tu ruta está lista.')
    navigate('/perfil')
  }

  return (
    <div style={{ maxWidth: 820 }}>
      <PageHead eyebrow={`Paso ${step + 1} de ${steps.length} · ${steps[step]}`} title="Evaluación inicial">Responde con sinceridad: sirve para adaptar la ruta, no para puntuarte.</PageHead>
      <div className="card stack">
        {step === 0 && (
          <>
            <fieldset className="stack" style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className="small muted" style={{ marginBottom: 6 }}>¿Qué experiencia tienes en mercados financieros?</legend>
              {([['ninguna', 'Ninguna, empiezo desde cero'], ['basica', 'He leído o visto vídeos, pero no he operado'], ['intermedia', 'He operado alguna vez (real o demo)'], ['avanzada', 'Opero con regularidad y llevo registro']] as const).map(([v, l]) => (
                <label key={v} className="checkline"><input type="radio" name="exp" checked={experience === v} onChange={() => setExperience(v)} />{l}</label>
              ))}
            </fieldset>
            <label className="field">¿Cuántas horas a la semana puedes dedicar a estudiar? <b style={{ color: 'var(--text)' }}>{hours} h</b>
              <input type="range" min={1} max={30} value={hours} onChange={e => setHours(Number(e.target.value))} />
            </label>
          </>
        )}
        {step === 1 && (
          <>
            <div className="small muted">¿Qué te gustaría conseguir? (elige las que quieras)</div>
            <div className="row">{GOALS.map(g => <button key={g} className="chip" aria-pressed={goals.includes(g)} onClick={() => toggle(goals, setGoals, g)}>{g}</button>)}</div>
            <label className="field">¿Hay algo que te cueste o que quieras que tengamos en cuenta?
              <textarea value={difficulties} onChange={e => setDifficulties(e.target.value)} placeholder="Ej.: me cuestan las matemáticas, me pongo nervioso con el dinero, tengo poco tiempo entre semana…" />
            </label>
          </>
        )}
        {step === 2 && (
          <>
            <label className="field">¿Cómo de cómodo te sientes con porcentajes y cálculos sencillos? <b style={{ color: 'var(--text)' }}>{math}/5</b>
              <input type="range" min={1} max={5} value={math} onChange={e => setMath(Number(e.target.value) as OnboardingResult['math'])} />
            </label>
            <label className="field">¿Cuánta experiencia tienes leyendo gráficos de velas? <b style={{ color: 'var(--text)' }}>{charts}/5</b>
              <input type="range" min={1} max={5} value={charts} onChange={e => setCharts(Number(e.target.value) as OnboardingResult['charts'])} />
            </label>
            <div className="small muted">¿Qué mercados conoces algo?</div>
            <div className="row">{MARKETS.map(m => <button key={m} className="chip" aria-pressed={markets.includes(m)} onClick={() => toggle(markets, setMarkets, m)}>{m}</button>)}</div>
            <div className="small muted">¿Qué herramientas has usado?</div>
            <div className="row">{TOOLS.map(m => <button key={m} className="chip" aria-pressed={tools.includes(m)} onClick={() => toggle(tools, setTools, m)}>{m}</button>)}</div>
          </>
        )}
        {step === 3 && (
          <div className="stack">
            <p className="small muted">Si no sabes la respuesta, marca "No lo sé": es más útil que adivinar.</p>
            {qs.map((q, i) => (
              <div key={q.id} className="card flat" style={{ background: 'var(--bg-2)' }}>
                <div style={{ fontWeight: 600, marginBottom: 8 }}>{i + 1}. {q.prompt}</div>
                <div className="row">
                  {q.type === 'tf'
                    ? [true, false].map(v => <button key={String(v)} className="chip" aria-pressed={answers[q.id] === v} onClick={() => setAnswers(a => ({ ...a, [q.id]: v }))}>{v ? 'Verdadero' : 'Falso'}</button>)
                    : q.options!.map((o, oi) => <button key={oi} className="chip" aria-pressed={answers[q.id] === oi} onClick={() => setAnswers(a => ({ ...a, [q.id]: oi }))}>{o}</button>)}
                  <button className="chip" aria-pressed={answers[q.id] === 'nose'} onClick={() => setAnswers(a => ({ ...a, [q.id]: 'nose' }))}>No lo sé</button>
                </div>
              </div>
            ))}
          </div>
        )}
        <div className="row between">
          <button className="btn ghost" disabled={step === 0} onClick={() => setStep(s => s - 1)}>Atrás</button>
          {step < steps.length - 1
            ? <button className="btn primary" onClick={() => setStep(s => s + 1)}>Siguiente <Icon name="chevron" /></button>
            : <button className="btn primary" disabled={Object.keys(answers).length < qs.length} onClick={finish}>Ver mi ruta</button>}
        </div>
      </div>
    </div>
  )
}
