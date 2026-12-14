import { useMemo } from 'react'
import { useStore } from '../lib/store'
import { stats, breakdown, MIN_SAMPLE_PATTERNS, MIN_GROUP } from '../lib/journal'
import { PageHead, Empty, DataBadge } from '../components/ui'
import { LineChart, BarChart } from '../components/Chart'
import { eurSigned, num, pct, rMult } from '../lib/format'
import { emoLabel } from './Psychology'
import { href } from '../lib/router'
import { usePageContext } from '../lib/pageContext'
import type { Emotion } from '../lib/types'

const DAYS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado']

export function StatsPage() {
  usePageContext({ section: 'Mis estadísticas' })
  const journal = useStore(s => s.journal)
  const st = useMemo(() => stats(journal), [journal])
  const groups = useMemo(() => ({
    setup: breakdown(journal, e => e.strategy),
    emotion: breakdown(journal, e => emoLabel(e.emotion as Emotion | '')),
    plan: breakdown(journal, e => (e.followedPlan ? 'Dentro del plan' : 'Fuera del plan')),
    day: breakdown(journal, e => DAYS[new Date(e.date + 'T12:00:00').getDay()]),
    market: breakdown(journal, e => e.market),
  }), [journal])
  if (journal.length === 0) return (
    <div><PageHead eyebrow="Espacio personal" title="Mis estadísticas" /><Empty icon="bars" title="Sin datos" action={<a className="btn primary" href={href('/diario')}>Ir al diario</a>}>Las estadísticas se calculan exclusivamente con las operaciones que registres en tu diario.</Empty></div>
  )
  const enough = st.n >= MIN_SAMPLE_PATTERNS
  return (
    <div>
      <PageHead eyebrow="Espacio personal" title="Mis estadísticas" actions={<DataBadge kind="calculado" />}>Métricas calculadas con tus {st.n} registros. {st.nR < st.n && `${st.n - st.nR} sin riesgo indicado no cuentan para las métricas en R.`}</PageHead>
      {!enough && <div className="callout warn mb"><p><b>Muestra pequeña ({st.n} operaciones).</b> Con menos de {MIN_SAMPLE_PATTERNS} operaciones las cifras varían mucho por azar y no se muestran "patrones". Sigue registrando.</p></div>}
      <div className="grid g4 mb">
        {[
          ['Resultado neto', eurSigned(st.netResult), st.netResult >= 0 ? 'pos' : 'neg'], ['Tasa de acierto', pct(st.winRate), ''], ['Esperanza', rMult(st.expectancyR), st.expectancyR >= 0 ? 'pos' : 'neg'],
          ['Profit factor', Number.isFinite(st.profitFactor) ? num(st.profitFactor, 2) : st.profitFactor === Infinity ? '∞' : '—', ''], ['Ganancia media', rMult(st.avgWinR), 'pos'], ['Pérdida media', rMult(st.avgLossR), 'neg'],
          ['Drawdown máximo', num(st.maxDrawdownR, 2) + ' R', 'neg'], ['Rachas máx. (+ / −)', `${st.maxWinStreak} / ${st.maxLossStreak}`, ''], ['SQN', Number.isFinite(st.sqn) ? num(st.sqn, 2) : '—', ''],
          ['Comisiones totales', eurSigned(-st.fees), 'neg'], ['Dentro del plan', pct(st.planRate, 0), ''], ['Operaciones', String(st.n), ''],
        ].map(([l, v, t]) => <div key={l} className="card kpi"><div className="label">{l}</div><div className={'value ' + t} style={{ fontSize: '1.35rem' }}>{v}</div></div>)}
      </div>
      <div className="grid g2">
        <div className="card"><h3>Curva de resultados en R</h3><LineChart series={[{ name: 'R acumulado', values: st.curveR }]} baseline={0} format={v => num(v, 1) + ' R'} xLabel="Operación" ariaLabel="Curva de resultados acumulados en R" /></div>
        <Breakdown title="Dentro vs fuera del plan" rows={groups.plan} always />
        <Breakdown title="Por estrategia / setup" rows={groups.setup} enough={enough} />
        <Breakdown title="Por emoción antes de entrar" rows={groups.emotion} enough={enough} />
        <Breakdown title="Por día de la semana" rows={groups.day} enough={enough} />
        <Breakdown title="Por mercado" rows={groups.market} enough={enough} />
      </div>
      <p className="xs muted mt">SQN = √min(n,100) × media(R) / desviación(R) (Van Tharp). Orientativo y solo con ≥ 30 operaciones. Frecuencias históricas, no predicciones.</p>
    </div>
  )
}

function Breakdown({ title, rows, enough, always }: { title: string; rows: ReturnType<typeof breakdown>; enough?: boolean; always?: boolean }) {
  const show = always || enough
  return (
    <div className="card">
      <h3>{title}</h3>
      {!show ? <p className="small muted">Disponible a partir de {MIN_SAMPLE_PATTERNS} operaciones para no confundir azar con patrones.</p> : (
        <>
          <BarChart data={rows.filter(r => Number.isFinite(r.expectancyR)).map(r => ({ label: r.key.slice(0, 10), value: Math.round(r.expectancyR * 100) / 100, color: r.expectancyR >= 0 ? 'var(--green)' : 'var(--red)' }))} format={v => num(v, 2) + ' R'} ariaLabel={title} height={150} />
          <div className="table-wrap mt-s"><table><thead><tr><th>Grupo</th><th className="r">n</th><th className="r">Acierto</th><th className="r">Esperanza</th></tr></thead>
            <tbody>{rows.map(r => <tr key={r.key}><td>{r.key}{r.n < MIN_GROUP && <span className="xs muted"> (pocos datos)</span>}</td><td className="r">{r.n}</td><td className="r">{pct(r.winRate, 0)}</td><td className={'r ' + (r.expectancyR >= 0 ? 'pos' : 'neg')}>{rMult(r.expectancyR)}</td></tr>)}</tbody></table></div>
        </>
      )}
    </div>
  )
}
