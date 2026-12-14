import { useEffect, useState } from 'react'
import { Icon } from './Icon'

/** Lectura en voz alta con la voz del propio navegador (gratis, sin conexión a servicios externos). */
const synth = typeof window !== 'undefined' ? window.speechSynthesis : undefined

function spanishVoice(): SpeechSynthesisVoice | undefined {
  const vs = synth?.getVoices() ?? []
  return vs.find(v => v.lang === 'es-ES') ?? vs.find(v => v.lang.startsWith('es'))
}

export function useSpeech() {
  const [speaking, setSpeaking] = useState(false)
  useEffect(() => () => synth?.cancel(), [])
  const stop = () => { synth?.cancel(); setSpeaking(false) }
  const speak = (text: string) => {
    if (!synth) return
    synth.cancel()
    const u = new SpeechSynthesisUtterance(text)
    u.lang = 'es-ES'
    const v = spanishVoice(); if (v) u.voice = v
    u.rate = 1
    u.onend = () => setSpeaking(false)
    u.onerror = () => setSpeaking(false)
    setSpeaking(true)
    synth.speak(u)
  }
  return { speak, stop, speaking, supported: !!synth }
}

export function ListenButton({ text, label = 'Escuchar' }: { text: string; label?: string }) {
  const { speak, stop, speaking, supported } = useSpeech()
  useEffect(() => stop, [text]) // eslint-disable-line
  if (!supported) return null
  return (
    <button className="btn ghost sm" onClick={() => speaking ? stop() : speak(text)} aria-pressed={speaking}>
      <Icon name={speaking ? 'pause' : 'play'} /> {speaking ? 'Parar' : label}
    </button>
  )
}
