import { useRef, useState } from 'react'
import { useStore } from '../lib/store'
import { Logo } from './Icon'

/**
 * Portada de bienvenida (petición usuaria 14-dic-2026): aparece al entrar a la web
 * y se desliza hacia arriba al pulsar el botón. Una vez por visita (sessionStorage).
 */
const KEY = 'aitors:splash-seen'

/** Velas decorativas (no son datos de mercado). Suben y vuelven al inicio para que el bucle no tenga saltos. */
const CANDLES = (() => {
  const out: { o: number; h: number; l: number; c: number }[] = []
  let p = 30
  const moves = [4, -2, 5, 3, -4, 6, -1, 5, -3, 7, 2, -5, 6, 4, -2, 7, -3, 5, -6, -4, 3, -8, -2, -5, 3, -6, -4, 2, -7, -3, -4, 3, -5, 2, -4, 5, -3, -2, 4, -2]
  const total = moves.reduce((x, y) => x + y, 0)
  moves[moves.length - 1] -= total // cierra donde empezó
  for (const m of moves) { const o = p; const c = p + m * 2.2; out.push({ o, c, h: Math.max(o, c) + 5, l: Math.min(o, c) - 5 }); p = c }
  return out
})()

export function Splash() {
  const name = useStore(s => s.profile.name)
  const done = useStore(s => s.academy.completed)
  const startY = useRef<number | null>(null)
  const [drag, setDrag] = useState(0)
  const [state, setState] = useState<'show' | 'leaving' | 'gone'>(() => {
    // ?portada en la dirección fuerza a verla otra vez.
    if (/[?&]portada\b/.test(location.search)) return 'show'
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
  // Como pasar una diapositiva: arrastrar hacia arriba (dedo o ratón), la rueda del ratón o las flechas del teclado.
  const onDown = (e: React.PointerEvent) => { if ((e.target as HTMLElement).closest('button')) return; startY.current = e.clientY; (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }
  const onMove = (e: React.PointerEvent) => { if (startY.current !== null) setDrag(Math.min(0, e.clientY - startY.current)) }
  const onUp = () => { if (startY.current === null) return; if (drag < -70) enter(); else setDrag(0); startY.current = null }
  const onWheel = (e: React.WheelEvent) => { if (state === 'show' && Math.abs(e.deltaY) > 10) enter() }
  const onKey = (e: React.KeyboardEvent) => { if (state === 'show' && ['ArrowUp', 'ArrowDown', 'PageDown', ' ', 'Enter'].includes(e.key)) { e.preventDefault(); enter() } }
  return (
    <div className={'splash' + (state === 'leaving' ? ' leaving' : '')} role="dialog" aria-modal="true" aria-label="Bienvenida"
      onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp} onWheel={onWheel} onKeyDown={onKey}
      style={drag ? { transform: `translateY(${drag}px)`, transition: 'none' } : undefined}>
      <div className="splash-glow" aria-hidden />
      <div className="splash-chart" aria-hidden>
        <svg className="splash-track" viewBox="0 0 1200 200" preserveAspectRatio="none">
          {[0, 600].map(off => CANDLES.map((k, i) => {
            const up = k.c >= k.o
            const x = off + 4 + i * (600 / CANDLES.length)
            const y = (v: number) => 196 - v * 1.6
            return (
              <g key={off + '-' + i} className={up ? 'up' : 'down'} style={{ animationDelay: `${0.1 + (off ? 0 : i * 0.04)}s` }}>
                <line x1={x + 4.5} x2={x + 4.5} y1={y(k.h)} y2={y(k.l)} strokeWidth={1.6} />
                <rect x={x} y={y(Math.max(k.o, k.c))} width={9} height={Math.max(3, Math.abs(k.c - k.o) * 1.6)} rx={1.5} />
              </g>
            )
          }))}
        </svg>
      </div>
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
