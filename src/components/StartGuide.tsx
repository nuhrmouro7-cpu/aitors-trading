import { useState } from 'react'
import { useStore } from '../lib/store'
import { UNITS } from '../data/academy'
import { href } from '../lib/router'
import { dayKey } from '../lib/format'
import { Icon } from './Icon'

/**
 * Guía "Por dónde empezar": recuadro pequeño abajo a la derecha con los primeros pasos
 * (petición del usuario, 14-dic-2026). Cada paso se marca solo al hacerlo.
 */
const KEY = 'aitors:guide'

export function StartGuide() {
  const hasProgram = useStore(s => !!s.profile.program)
  const lastCheckin = useStore(s => s.psychology.checkins[0]?.date)
  const completed = useStore(s => s.academy.completed)
  const exams = useStore(s => s.exams.length)
  const [mode, setMode] = useState<'open' | 'min' | 'hidden'>(() => (localStorage.getItem(KEY) as 'open' | 'min' | 'hidden') || (window.innerWidth < 700 ? 'min' : 'open'))
  const set = (m: 'open' | 'min' | 'hidden') => { setMode(m); try { localStorage.setItem(KEY, m) } catch { /* sin almacenamiento */ } }

  const t1 = UNITS[0]
  const steps = [
    { label: 'Charla de bienvenida: cuéntanos tus metas', to: '/mi-programa', done: hasProgram },
    { label: 'Charla diaria de hoy (1 minuto)', to: '/psicologia/chequeo', done: !!lastCheckin && dayKey(new Date(lastCheckin)) === dayKey() },
    { label: 'Lección 0: las palabras básicas', to: '/academia/leccion/ini-palabras-basicas', done: !!completed['ini-palabras-basicas'] },
    { label: `Termina el tema 1: ${t1.title.toLowerCase()}`, to: `/academia/leccion/${t1.lessons.find(id => !completed[id]) ?? t1.lessons[0]}`, done: t1.lessons.every(id => completed[id]) },
    { label: 'Tu primer repaso en Exámenes', to: '/examenes', done: exams > 0 },
  ]
  const done = steps.filter(s => s.done).length
  const next = steps.find(s => !s.done)

  if (mode === 'hidden') return null
  if (mode === 'min') {
    return (
      <button className="guide-pill" onClick={() => set('open')} aria-label="Abrir la guía de primeros pasos">
        <Icon name="compass" /> Por dónde empezar <b className="num">{done}/{steps.length}</b>
      </button>
    )
  }
  return (
    <aside className="guide-card" aria-label="Guía de primeros pasos">
      <div className="row between" style={{ alignItems: 'center' }}>
        <b><Icon name="compass" /> Por dónde empezar</b>
        <button className="btn ghost sm" onClick={() => set('min')} aria-label="Minimizar la guía">—</button>
      </div>
      <div className="guide-bar"><div style={{ width: `${done / steps.length * 100}%` }} /></div>
      <ol className="guide-steps">
        {steps.map((s, i) => (
          <li key={i} className={s.done ? 'done' : s === next ? 'next' : ''}>
            <a href={href(s.to)} onClick={() => { if (window.innerWidth < 700) set('min') }}>
              <span className="guide-num">{s.done ? '✓' : i + 1}</span>
              <span>{s.label}</span>
            </a>
          </li>
        ))}
      </ol>
      {next ? <a className="btn primary sm" style={{ width: '100%', justifyContent: 'center' }} href={href(next.to)} onClick={() => { if (window.innerWidth < 700) set('min') }}><Icon name="play" /> Siguiente paso</a>
        : <div className="small"><p style={{ margin: '0 0 8px' }}>¡Primeros pasos completados! A partir de aquí, sigue tu programa.</p><button className="btn ghost sm" onClick={() => set('hidden')}>Ocultar la guía</button></div>}
    </aside>
  )
}
