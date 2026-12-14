import { useState } from 'react'
import { setState, useStore } from '../lib/store'
import { PageHead, Empty, toast, confirmDialog, ContextMenu } from '../components/ui'
import { Icon } from '../components/Icon'
import { dayKey, uid } from '../lib/format'
import { weekKey } from '../lib/selectors'
import { usePageContext } from '../lib/pageContext'
import type { Goal } from '../lib/types'

const SUGGESTED: [string, Goal['period']][] = [
  ['Estudiar 30 minutos', 'diario'],
  ['Repasar las tarjetas de memoria pendientes', 'diario'],
  ['Hacer el chequeo emocional antes de practicar', 'diario'],
  ['Completar 2 lecciones', 'semanal'],
  ['Hacer un examen y revisar los errores', 'semanal'],
  ['Revisión semanal del diario (20 min)', 'semanal'],
]

export function GoalsPage() {
  usePageContext({ section: 'Mis objetivos' })
  const goals = useStore(s => s.goals)
  const [title, setTitle] = useState('')
  const [period, setPeriod] = useState<Goal['period']>('diario')
  const today = dayKey(), week = weekKey()
  const add = (t: string, p: Goal['period']) => {
    if (!t.trim()) return
    setState(s => ({ ...s, goals: [...s.goals, { id: uid('g'), title: t.trim(), period: p, doneOn: [], createdAt: new Date().toISOString() }] }))
    toast('Objetivo creado')
  }
  const streak = (g: Goal) => {
    let n = 0
    const d = new Date()
    if (g.period === 'diario') {
      if (!g.doneOn.includes(dayKey(d))) d.setDate(d.getDate() - 1)
      while (g.doneOn.includes(dayKey(d))) { n++; d.setDate(d.getDate() - 1) }
    } else {
      if (!g.doneOn.includes(weekKey(d))) d.setDate(d.getDate() - 7)
      while (g.doneOn.includes(weekKey(d))) { n++; d.setDate(d.getDate() - 7) }
    }
    return n
  }
  return (
    <div>
      <PageHead eyebrow="General" title="Mis objetivos">Objetivos de estudio y de proceso. Por diseño, aquí no se fijan objetivos de dinero ni de número de operaciones.</PageHead>
      <div className="grid g2">
        <div className="card stack">
          <h2>Nuevo objetivo</h2>
          <label className="field">Descripción<input value={title} onChange={e => setTitle(e.target.value)} placeholder="Ej.: Leer una lección antes de cenar" onKeyDown={e => { if (e.key === 'Enter') { add(title, period); setTitle('') } }} /></label>
          <div className="row">
            <button className="chip" aria-pressed={period === 'diario'} onClick={() => setPeriod('diario')}>Diario</button>
            <button className="chip" aria-pressed={period === 'semanal'} onClick={() => setPeriod('semanal')}>Semanal</button>
            <span className="spacer" />
            <button className="btn primary" disabled={!title.trim()} onClick={() => { add(title, period); setTitle('') }}><Icon name="plus" /> Añadir</button>
          </div>
          <div className="small muted mt-s">Sugerencias</div>
          <div className="row">{SUGGESTED.filter(([t]) => !goals.some(g => g.title === t)).map(([t, p]) => <button key={t} className="chip" onClick={() => add(t, p)}>+ {t}</button>)}</div>
        </div>
        <div className="card">
          <h2>Mis objetivos</h2>
          {goals.length === 0 ? <Empty icon="target" title="Todavía no hay objetivos">Crea uno o usa una sugerencia.</Empty> : (
            <div className="stack" style={{ gap: 6 }}>
              {goals.map(g => {
                const key = g.period === 'diario' ? today : week
                const done = g.doneOn.includes(key)
                return (
                  <div key={g.id} className="checkline" style={{ alignItems: 'center' }}>
                    <input type="checkbox" checked={done} aria-label={'Completar ' + g.title} onChange={() => setState(s => ({ ...s, goals: s.goals.map(x => x.id !== g.id ? x : { ...x, doneOn: done ? x.doneOn.filter(k => k !== key) : [...x.doneOn, key] }) }))} />
                    <span style={{ flex: 1 }}>{g.title}<div className="xs muted">{g.period === 'diario' ? 'Hoy' : 'Esta semana'} · racha: {streak(g)}</div></span>
                    <span className="badge">{g.period}</span>
                    <ContextMenu items={[{ label: 'Eliminar', icon: 'trash', danger: true, onClick: async () => {
                      if (await confirmDialog({ title: 'Eliminar objetivo', body: `¿Eliminar «${g.title}» y su historial?`, confirm: 'Eliminar', danger: true })) {
                        setState(s => ({ ...s, goals: s.goals.filter(x => x.id !== g.id) })); toast('Objetivo eliminado')
                      }
                    } }]} />
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
