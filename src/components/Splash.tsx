import { useRef, useState } from 'react'
import { useStore } from '../lib/store'
import { Logo } from './Icon'

/**
 * Portada de bienvenida (petición usuaria 14-dic-2026): aparece al entrar a la web
 * y se desliza hacia arriba al pulsar el botón. Una vez por visita (sessionStorage).
 */
const KEY = 'aitors:splash-seen'

export function Splash() {
  const name = useStore(s => s.profile.name)
  const done = useStore(s => s.academy.completed)
  const startY = useRef<number | null>(null)
  const [drag, setDrag] = useState(0)
  const [state, setState] = useState<'show' | 'leaving' | 'gone'>(() => {
    try { return sessionStorage.getItem(KEY) ? 'gone' : 'show' } catch { return 'show' }
  })
  if (state === 'gone') return null
  const returning = Object.keys(done).length > 0
  const enter = () => {
    try { sessionStorage.setItem(KEY, '1') } catch { /* sin almacenamiento */ }
    setDrag(0)
    setState('leaving')
    document.body.classList.add('app-entering')
    window.setTimeout(() => setState('gone'), 1500)
    window.setTimeout(() => document.body.classList.remove('app-entering'), 1800)
  }
  // Deslizar con el dedo hacia arriba también abre la web.
  const onStart = (e: React.TouchEvent) => { startY.current = e.touches[0].clientY }
  const onMove = (e: React.TouchEvent) => { if (startY.current !== null) setDrag(Math.min(0, e.touches[0].clientY - startY.current)) }
  const onEnd = () => { if (drag < -70) enter(); else setDrag(0); startY.current = null }
  return (
    <div className={'splash' + (state === 'leaving' ? ' leaving' : '')} role="dialog" aria-modal="true" aria-label="Bienvenida"
      onTouchStart={onStart} onTouchMove={onMove} onTouchEnd={onEnd}
      style={drag ? { transform: `translateY(${drag}px)`, transition: 'none' } : undefined}>
      <div className="splash-glow" aria-hidden />
      <svg className="splash-chart" viewBox="0 0 600 160" preserveAspectRatio="none" aria-hidden>
        <polyline points="0,140 60,120 110,130 170,95 220,105 280,70 330,82 390,50 440,62 500,30 560,38 600,15" fill="none" stroke="var(--green)" strokeWidth="3" />
      </svg>
      <div className="splash-inner">
        <Logo className="splash-logo" />
        <div className="splash-eyebrow">Learn · Analyze · Test · Evolve</div>
        <h1 className="splash-title">{returning ? <>Bienvenido de nuevo{name ? `, ${name}` : ''}</> : <>Bienvenido a <span>Aitors Trading</span></>}</h1>
        <p className="splash-sub">
          {returning
            ? 'Tu programa te está esperando. Un paso más hoy, con calma y con plan.'
            : '¿Estás listo para convertirte en un trader con cabeza, disciplina y un plan propio? Empezamos desde cero, paso a paso, y no estás solo.'}
        </p>
        <button className="btn primary splash-btn" onClick={enter} autoFocus>
          {returning ? 'Continuar' : 'Estoy listo'} <span aria-hidden>↑</span>
        </button>
        <div className="splash-swipe" aria-hidden><span>⌃</span>o desliza hacia arriba</div>
        <div className="splash-note">Formación con cuenta de práctica · sin dinero real</div>
      </div>
    </div>
  )
}
