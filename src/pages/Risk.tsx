import { useMemo, useState } from 'react'
import { PageHead, Tabs, NumField, Disclaimer, DataBadge } from '../components/ui'
import { LineChart, BarChart } from '../components/Chart'
import { Icon } from '../components/Icon'
import { eur, eurSigned, num, pct, rMult } from '../lib/format'
import { positionSize, riskReward, lossStreakCurve, probLosingStreak, typicalLosingStreak, recoveryNeeded, monteCarloRuin, expectancy, leverageMargin, costImpact, exposure, type ExposurePosition } from '../lib/risk'
import { navigate, href } from '../lib/router'
import { useStore } from '../lib/store'
import { accountMetrics } from '../lib/selectors'
import { usePageContext } from '../lib/pageContext'

const TOOLS = [
  { id: 'tamano', label: 'Tamaño de posición' }, { id: 'rr', label: 'Beneficio/riesgo' }, { id: 'rachas', label: 'Rachas de pérdidas' },
  { id: 'recuperacion', label: 'Drawdown y recuperación' }, { id: 'ruina', label: 'Riesgo de ruina (Monte Carlo)' }, { id: 'esperanza', label: 'Esperanza matemática' },
  { id: 'apalancamiento', label: 'Apalancamiento y margen' }, { id: 'costes', label: 'Comisiones y deslizamiento' }, { id: 'exposicion', label: 'Riesgo acumulado' },
] as const

export function RiskPage({ tool = 'tamano' }: { tool?: string }) {
  const t = TOOLS.some(x => x.id === tool) ? tool : 'tamano'
  usePageContext({ section: 'Gestión de riesgos', detail: TOOLS.find(x => x.id === t)?.label })
  return (
    <div>
      <PageHead eyebrow="Práctica" title="Centro de gestión de riesgos">La conservación del capital es la prioridad. Todas las herramientas aceptan tus valores y explican sus hipótesis. Nunca se sugiere aumentar el riesgo para recuperar pérdidas.</PageHead>
      <Tabs tabs={TOOLS.map(x => ({ id: x.id, label: x.label }))} value={t} onChange={v => navigate(`/riesgos/${v}`)} />
      {t === 'tamano' && <SizeTool />}
      {t === 'rr' && <RRTool />}
      {t === 'rachas' && <StreakTool />}
      {t === 'recuperacion' && <RecoveryTool />}
      {t === 'ruina' && <RuinTool />}
      {t === 'esperanza' && <ExpTool />}
      {t === 'apalancamiento' && <LevTool />}
      {t === 'costes' && <CostTool />}
      {t === 'exposicion' && <ExposureTool />}
      <div className="mt"><Disclaimer compact /></div>
    </div>
  )
}

function Out({ items }: { items: [string, React.ReactNode, string?][] }) {
  return <div className="grid g3">{items.map(([l, v, tone]) => <div key={l} className="card kpi flat"><div className="label">{l}</div><div className={'value ' + (tone ?? '')} style={{ fontSize: '1.3rem' }}>{v}</div></div>)}</div>
}
function Hyp({ children }: { children: React.ReactNode }) {
  return <div className="callout small mt"><p><b>Hipótesis y limitaciones:</b> {children}</p></div>
}
function useCapital() {
  const s = useStore(x => x)
  return { capital: accountMetrics(s).equity, risk: s.psychology.plan.riskPerTradePct }
}

function SizeTool() {
  const d = useCapital()
  const [capital, setCapital] = useState(d.capital)
  const [riskPct, setRiskPct] = useState(d.risk)
  const [entry, setEntry] = useState(100), [stop, setStop] = useState(98)
  const [pv, setPv] = useState(1), [step, setStep] = useState(1)
  const r = positionSize({ capital, riskPct, entry, stop, pointValue: pv, lotStep: step })
  return (
    <div className="grid g2">
      <div className="card stack">
        <h2>Datos de la operación</h2>
        <div className="grid g2">
          <NumField label="Capital" suffix="€" value={capital} onChange={setCapital} min={1} hint="Por defecto, tu patrimonio virtual" />
          <NumField label="Riesgo por operación" suffix="%" value={riskPct} onChange={setRiskPct} min={0.01} max={100} hint="Por defecto, el de tu plan de disciplina" />
          <NumField label="Precio de entrada" value={entry} onChange={setEntry} min={0} />
          <NumField label="Stop loss" value={stop} onChange={setStop} min={0} />
          <NumField label="Valor por punto y unidad" suffix="€" value={pv} onChange={setPv} min={0.000001} hint="Acciones en €: 1. Futuros/CFD: según el contrato" />
          <NumField label="Tamaño mínimo (paso)" value={step} onChange={setStep} min={0} hint="1 acción, 0,01 lotes… 0 = sin redondeo" />
        </div>
        {riskPct > 2 && <div className="callout warn small"><p>Arriesgar más del 2 % por operación hace que las rachas normales provoquen caídas importantes.</p></div>}
      </div>
      <div className="stack">
        {'error' in r ? <div className="callout danger"><p>{r.error}</p></div> : (
          <>
            <Out items={[
              ['Unidades a operar', num(r.units, step && step < 1 ? 2 : 0)],
              ['Riesgo planificado (1 R)', eur(r.riskAmount)],
              ['Riesgo real tras redondeo', eur(r.actualRisk), r.actualRisk > r.riskAmount + 1e-9 ? 'neg' : ''],
              ['Distancia al stop', num(r.stopDistance, 4)],
              ['Valor nominal', eur(r.notional)],
              ['Apalancamiento implícito', num(r.leverage, 2) + ':1', r.leverage > 5 ? 'warn' : ''],
            ]} />
            {r.units === 0 && <div className="callout warn small"><p>Con este capital y este stop no se puede abrir ni la unidad mínima sin superar el riesgo. Reduce el stop (si el análisis lo permite) o no operes.</p></div>}
          </>
        )}
        <Hyp>Unidades = (capital × riesgo) / (|entrada − stop| × valor por punto), redondeado siempre hacia abajo. No incluye comisiones, spread ni deslizamiento: un stop puede ejecutarse peor que su precio (gaps). Consulta el valor por punto de tu instrumento con tu bróker.</Hyp>
      </div>
    </div>
  )
}

function RRTool() {
  const [entry, setEntry] = useState(100), [stop, setStop] = useState(95), [target, setTarget] = useState(110), [cost, setCost] = useState(0.2)
  const r = riskReward({ entry, stop, target, costPerUnit: cost })
  const table = [0.5, 1, 1.5, 2, 3, 4].map(rr => ({ label: num(rr, 1), value: Math.round(100 / (1 + rr)) }))
  return (
    <div className="grid g2">
      <div className="card stack">
        <h2>Operación</h2>
        <div className="grid g2">
          <NumField label="Entrada" value={entry} onChange={setEntry} min={0} /><NumField label="Stop" value={stop} onChange={setStop} min={0} />
          <NumField label="Objetivo" value={target} onChange={setTarget} min={0} /><NumField label="Costes por unidad (ida y vuelta)" value={cost} onChange={setCost} min={0} />
        </div>
        <h3 className="mt">Acierto mínimo según el ratio</h3>
        <BarChart data={table} format={v => v + ' %'} ariaLabel="Tasa de acierto mínima por ratio" height={170} />
      </div>
      <div className="stack">
        {'error' in r ? <div className="callout danger"><p>{r.error}</p></div> : (
          <Out items={[['Tipo', r.side === 'long' ? 'Compra (largo)' : 'Venta (corto)'], ['Ratio bruto', num(r.rr, 2) + ' : 1'], ['Ratio neto de costes', num(r.rrNet, 2) + ' : 1'], ['Acierto mínimo bruto', pct(r.breakevenWinRate)], ['Acierto mínimo neto', pct(r.breakevenWinRateNet), 'warn'], ['Riesgo / beneficio por unidad', `${num(r.risk, 2)} / ${num(r.reward, 2)}`]]} />
        )}
        <Hyp>Acierto de equilibrio = 1 / (1 + ratio). El ratio solo indica cuánto ganas frente a cuánto arriesgas: no dice con qué frecuencia se alcanza el objetivo. Un ratio alto con poca probabilidad de alcanzarse puede tener esperanza negativa.</Hyp>
      </div>
    </div>
  )
}

function StreakTool() {
  const d = useCapital()
  const [capital, setCapital] = useState(d.capital), [risk, setRisk] = useState(d.risk), [losses, setLosses] = useState(10)
  const [wr, setWr] = useState(45), [nTrades, setNTrades] = useState(100)
  const curve = lossStreakCurve(capital, risk, losses)
  const probs = [3, 5, 7, 10, 12, 15].map(k => ({ label: String(k), value: Math.round(probLosingStreak(wr / 100, k, nTrades) * 1000) / 10 }))
  const typical = typicalLosingStreak(wr / 100, nTrades)
  return (
    <div className="grid g2">
      <div className="card stack">
        <h2>¿Cómo evoluciona el capital tras N pérdidas seguidas?</h2>
        <div className="grid g3"><NumField label="Capital" suffix="€" value={capital} onChange={setCapital} min={1} /><NumField label="Riesgo" suffix="%" value={risk} onChange={setRisk} min={0.1} max={50} /><NumField label="Pérdidas seguidas" value={losses} onChange={v => setLosses(Math.round(v))} min={1} max={60} /></div>
        <LineChart series={[{ name: 'Capital', values: curve }, { name: '2 %', values: lossStreakCurve(capital, 2, losses), color: 'var(--amber)', dashed: true }, { name: '5 %', values: lossStreakCurve(capital, 5, losses), color: 'var(--red)', dashed: true }]} format={v => eur(v, 0)} xLabel="Pérdida nº" ariaLabel="Evolución del capital en una racha" />
        <div className="legend"><span><i style={{ background: 'var(--green)' }} />Tu riesgo ({num(risk, 1)} %)</span><span><i style={{ background: 'var(--amber)' }} />2 %</span><span><i style={{ background: 'var(--red)' }} />5 %</span></div>
        <Out items={[['Capital final', eur(curve[curve.length - 1], 0)], ['Caída total', pct(1 - curve[curve.length - 1] / capital), 'neg'], ['Ganancia para recuperar', pct(recoveryNeeded(1 - curve[curve.length - 1] / capital)), 'warn']]} />
      </div>
      <div className="card stack">
        <h2>¿Qué rachas son normales?</h2>
        <div className="grid g2"><NumField label="Tasa de acierto" suffix="%" value={wr} onChange={setWr} min={1} max={99} /><NumField label="Número de operaciones" value={nTrades} onChange={v => setNTrades(Math.round(v))} min={5} max={2000} /></div>
        <p className="small">Probabilidad de sufrir <b>al menos una</b> racha de k o más pérdidas seguidas en {nTrades} operaciones:</p>
        <BarChart data={probs} format={v => num(v, 1) + ' %'} ariaLabel="Probabilidad de rachas de pérdidas" color="var(--amber)" />
        <div className="callout small"><p>Con un {wr} % de acierto, en {nTrades} operaciones la racha más larga "típica" (probabilidad ≥ 50 %) es de unas <b>{typical} pérdidas seguidas</b>. Prepárate psicológica y financieramente para ella.</p></div>
        <Hyp>Operaciones independientes con la misma probabilidad de acierto y riesgo fijo sobre el capital actual. Cálculo exacto (programación dinámica), no simulación. En la realidad las operaciones pueden estar correlacionadas, lo que alarga las rachas.</Hyp>
      </div>
    </div>
  )
}

function RecoveryTool() {
  const [peak, setPeak] = useState(12000), [current, setCurrent] = useState(9000)
  const dd = peak > 0 ? Math.max(0, (peak - current) / peak) : 0
  const data = [5, 10, 20, 30, 40, 50, 60, 75, 90].map(x => ({ label: x + '%', value: Math.round(recoveryNeeded(x / 100) * 1000) / 10 }))
  return (
    <div className="grid g2">
      <div className="card stack">
        <h2>Tu drawdown</h2>
        <div className="grid g2"><NumField label="Máximo alcanzado" suffix="€" value={peak} onChange={setPeak} min={0} /><NumField label="Capital actual" suffix="€" value={current} onChange={setCurrent} min={0} /></div>
        {current > peak ? <div className="callout small"><p>El capital actual supera el máximo indicado: no hay drawdown.</p></div> :
          <Out items={[['Drawdown', pct(dd), 'neg'], ['Pérdida', eur(peak - current, 0), 'neg'], ['Ganancia necesaria', pct(recoveryNeeded(dd)), 'warn']]} />}
        <Hyp>Ganancia necesaria = d / (1 − d). La relación no es lineal: cuanto mayor es la pérdida, más desproporcionado es el esfuerzo para recuperarla. Por eso no se debe aumentar el riesgo durante un drawdown.</Hyp>
      </div>
      <div className="card">
        <h2>Tabla de recuperación</h2>
        <BarChart data={data} format={v => num(v, 0) + ' %'} ariaLabel="Ganancia necesaria según la pérdida" color="var(--red)" height={220} />
      </div>
    </div>
  )
}

function RuinTool() {
  const d = useCapital()
  const [wr, setWr] = useState(45), [payoff, setPayoff] = useState(1.5), [risk, setRisk] = useState(d.risk), [maxDD, setMaxDD] = useState(30), [trades, setTrades] = useState(250), [seed, setSeed] = useState(42)
  const [params, setParams] = useState({ wr, payoff, risk, maxDD, trades, seed })
  const res = useMemo(() => monteCarloRuin({ winRate: params.wr / 100, payoff: params.payoff, riskPct: params.risk, maxDD: params.maxDD / 100, trades: params.trades, paths: 5000, seed: params.seed }), [params])
  const e = expectancy({ winRate: params.wr / 100, avgWinR: params.payoff, avgLossR: 1 })
  return (
    <div className="grid g2">
      <div className="card stack">
        <h2>Parámetros</h2>
        <div className="grid g2">
          <NumField label="Tasa de acierto" suffix="%" value={wr} onChange={setWr} min={1} max={99} />
          <NumField label="Ganancia media / pérdida media" suffix="R" value={payoff} onChange={setPayoff} min={0.1} max={20} />
          <NumField label="Riesgo por operación" suffix="%" value={risk} onChange={setRisk} min={0.1} max={50} />
          <NumField label="Umbral de 'ruina'" suffix="% de pérdida" value={maxDD} onChange={setMaxDD} min={5} max={95} />
          <NumField label="Operaciones" value={trades} onChange={v => setTrades(Math.round(v))} min={10} max={2000} />
          <NumField label="Semilla" value={seed} onChange={v => setSeed(Math.round(v))} min={0} hint="Misma semilla = mismo resultado" />
        </div>
        <button className="btn primary" onClick={() => setParams({ wr, payoff, risk, maxDD, trades, seed })}><Icon name="play" /> Simular 5.000 trayectorias</button>
        <div className={'callout small ' + (e > 0 ? 'ok' : 'danger')}><p>Esperanza con estos parámetros: <b>{rMult(e)}</b> por operación (sin costes). {e <= 0 && 'Con esperanza negativa o nula, la ruina es cuestión de tiempo, sea cual sea el tamaño.'}</p></div>
      </div>
      <div className="stack">
        <div className="row"><DataBadge kind="ficticio" /><span className="xs muted">Trayectorias simuladas a partir de tus supuestos, no datos de mercado.</span></div>
        <Out items={[
          [`P(perder ≥ ${params.maxDD} % del capital inicial)`, pct(res.probLossFromStart), res.probLossFromStart > 0.1 ? 'neg' : ''],
          [`P(drawdown ≥ ${params.maxDD} % desde máximos)`, pct(res.probDDFromPeak), res.probDDFromPeak > 0.2 ? 'neg' : ''],
          ['Aproximación analítica (horizonte infinito)', pct(res.analytic)],
          ['Capital final mediano', '×' + num(res.medianFinalMultiple, 2)],
          ['Rango 5 %–95 % del capital final', `×${num(res.p5FinalMultiple, 2)} – ×${num(res.p95FinalMultiple, 2)}`],
          ['Peor racha mediana / percentil 95', `${num(res.medianMaxStreak, 0)} / ${num(res.p95MaxStreak, 0)}`],
        ]} />
        <div className="card">
          <h3>20 trayectorias de ejemplo (múltiplo del capital)</h3>
          <LineChart series={res.samplePaths.map((p, i) => ({ name: 'T' + i, values: p, width: 1.2, opacity: 0.55, color: i % 2 ? 'var(--blue)' : 'var(--green)' }))} baseline={1} format={v => '×' + num(v, 2)} xLabel="Operación" ariaLabel="Trayectorias Monte Carlo" />
        </div>
        <Hyp>Operaciones independientes; cada pérdida es exactamente 1 R y cada ganancia el ratio indicado; riesgo fijo sobre el capital actual; sin costes ni deslizamiento. La aproximación analítica (difusión del log-capital) supone un horizonte ilimitado. Los resultados describen tus supuestos, no el mercado: si la tasa de acierto real es menor, la ruina aumenta.</Hyp>
      </div>
    </div>
  )
}

function ExpTool() {
  const journal = useStore(s => s.journal)
  const [wr, setWr] = useState(40), [g, setG] = useState(2), [l, setL] = useState(1), [c, setC] = useState(0.05), [n, setN] = useState(100)
  const e = expectancy({ winRate: wr / 100, avgWinR: g, avgLossR: l, costR: c })
  const grid = [30, 40, 50, 60].map(w => ({ label: w + '%', value: Math.round(expectancy({ winRate: w / 100, avgWinR: g, avgLossR: l, costR: c }) * 100) / 100, color: expectancy({ winRate: w / 100, avgWinR: g, avgLossR: l, costR: c }) >= 0 ? 'var(--green)' : 'var(--red)' }))
  return (
    <div className="grid g2">
      <div className="card stack">
        <h2>Datos</h2>
        <div className="grid g2">
          <NumField label="Tasa de acierto" suffix="%" value={wr} onChange={setWr} min={0} max={100} /><NumField label="Ganancia media" suffix="R" value={g} onChange={setG} min={0} />
          <NumField label="Pérdida media" suffix="R" value={l} onChange={setL} min={0} /><NumField label="Costes por operación" suffix="R" value={c} onChange={setC} min={0} />
          <NumField label="Operaciones previstas" value={n} onChange={v => setN(Math.round(v))} min={1} />
        </div>
        {journal.length > 0 && <a className="small" href={href('/estadisticas')}>Ver la esperanza real calculada con tu diario →</a>}
        <h3 className="mt">Sensibilidad a la tasa de acierto</h3>
        <BarChart data={grid} format={v => num(v, 2) + ' R'} ariaLabel="Esperanza según la tasa de acierto" />
      </div>
      <div className="stack">
        <Out items={[['Esperanza por operación', rMult(e), e > 0 ? 'pos' : 'neg'], [`Esperada en ${n} operaciones`, rMult(e * n, 1), e > 0 ? 'pos' : 'neg'], ['Con 1 R = 100 €', eurSigned(e * n * 100, 0), e > 0 ? 'pos' : 'neg']]} />
        <Hyp>E = p·G − (1 − p)·P − costes. Es una media a largo plazo: con pocas operaciones el resultado real puede ser muy distinto. Los valores de entrada deben salir de datos (diario o backtest con muestra suficiente), no de la intuición.</Hyp>
      </div>
    </div>
  )
}

function LevTool() {
  const d = useCapital()
  const [capital, setCapital] = useState(d.capital), [notional, setNotional] = useState(d.capital * 3), [lev, setLev] = useState(30)
  const r = leverageMargin({ capital, notional, leverage: lev })
  const moves = [-10, -5, -2, -1, 1, 2, 5, 10].map(m => ({ label: (m > 0 ? '+' : '') + m + '%', value: Math.round(notional * m / 100), color: m > 0 ? 'var(--green)' : 'var(--red)' }))
  return (
    <div className="grid g2">
      <div className="card stack">
        <h2>Posición</h2>
        <div className="grid g3"><NumField label="Capital" suffix="€" value={capital} onChange={setCapital} min={1} /><NumField label="Tamaño (nominal)" suffix="€" value={notional} onChange={setNotional} min={1} /><NumField label="Apalancamiento máximo" suffix=":1" value={lev} onChange={setLev} min={1} max={500} hint="UE minoristas: 30 divisas principales … 2 cripto" /></div>
        <h3 className="mt">Resultado según el movimiento del precio</h3>
        <BarChart data={moves} format={v => eur(v, 0)} ariaLabel="Resultado en euros según movimiento" />
      </div>
      <div className="stack">
        {'error' in r ? <div className="callout danger"><p>{r.error}</p></div> : (
          <Out items={[['Margen bloqueado', eur(r.margin)], ['Apalancamiento efectivo', num(r.effectiveLeverage, 2) + ':1', r.effectiveLeverage > 5 ? 'warn' : ''], ['Pérdida por cada 1 % en contra', eur(r.lossPer1Pct), 'neg'], ['Movimiento que agota el capital', pct(r.movePctToLoseCapital, 2), 'neg'], ['Movimiento hasta cierre por margen', pct(r.movePctToCloseOut, 2), 'warn'], ['Pérdida en % del capital por 1 %', pct(r.lossPer1Pct / capital, 2)]]} />
        )}
        <Hyp>Una sola posición abierta; cierre por margen cuando el patrimonio cae al 50 % del margen (regla ESMA para CFD minoristas). En la realidad influyen spread, financiación, gaps y las reglas concretas del bróker. El apalancamiento disponible no es una recomendación de uso.</Hyp>
      </div>
    </div>
  )
}

function CostTool() {
  const [gross, setGross] = useState(0.2), [cost, setCost] = useState(0.06), [slip, setSlip] = useState(0.03), [n, setN] = useState(20)
  const r = costImpact(gross, cost, slip, n)
  const sens = [0, 0.05, 0.1, 0.15, 0.2, 0.25].map(c => ({ label: num(c, 2), value: Math.round((gross - c) * n * 100) / 100, color: gross - c >= 0 ? 'var(--green)' : 'var(--red)' }))
  return (
    <div className="grid g2">
      <div className="card stack">
        <h2>Costes</h2>
        <div className="grid g2"><NumField label="Esperanza bruta" suffix="R" value={gross} onChange={setGross} /><NumField label="Spread + comisión" suffix="R/operación" value={cost} onChange={setCost} min={0} /><NumField label="Deslizamiento medio" suffix="R/operación" value={slip} onChange={setSlip} min={0} /><NumField label="Operaciones al mes" value={n} onChange={setN} min={0} /></div>
        <h3 className="mt">Resultado mensual según el coste total por operación (R)</h3>
        <BarChart data={sens} format={v => num(v, 1) + ' R'} ariaLabel="Sensibilidad a costes" />
      </div>
      <div className="stack">
        <Out items={[['Esperanza neta', rMult(r.net), r.net > 0 ? 'pos' : 'neg'], ['Resultado mensual esperado', rMult(r.monthlyR, 1), r.monthlyR > 0 ? 'pos' : 'neg'], ['Ventaja consumida por costes', Number.isFinite(r.costShare) ? pct(r.costShare, 0) : '—', 'warn']]} />
        <Hyp>Para pasar costes a R: coste en € ÷ riesgo por operación en €. Ejemplo: 3 € de comisión con 100 € de riesgo = 0,03 R. En estrategias de alta frecuencia los costes son el factor decisivo.</Hyp>
      </div>
    </div>
  )
}

function ExposureTool() {
  const [rows, setRows] = useState<ExposurePosition[]>([{ name: 'EUR/USD largo', riskPct: 1, group: 'USD' }, { name: 'GBP/USD largo', riskPct: 1, group: 'USD' }, { name: 'Oro largo', riskPct: 0.5, group: 'Oro' }])
  const [limit, setLimit] = useState(4)
  const r = exposure(rows)
  return (
    <div className="grid g2">
      <div className="card stack">
        <h2>Posiciones abiertas (hipotéticas)</h2>
        {rows.map((p, i) => (
          <div key={i} className="grid" style={{ gridTemplateColumns: '2fr 1fr 1fr auto', gap: 8, alignItems: 'end' }}>
            <label className="field">Posición<input value={p.name} onChange={e => setRows(rs => rs.map((x, j) => j === i ? { ...x, name: e.target.value } : x))} /></label>
            <NumField label="Riesgo %" value={p.riskPct} onChange={v => setRows(rs => rs.map((x, j) => j === i ? { ...x, riskPct: v } : x))} min={0} max={100} />
            <label className="field">Factor común<input value={p.group} onChange={e => setRows(rs => rs.map((x, j) => j === i ? { ...x, group: e.target.value } : x))} /></label>
            <button className="btn ghost icon-btn" aria-label="Quitar posición" onClick={() => setRows(rs => rs.filter((_, j) => j !== i))}><Icon name="trash" /></button>
          </div>
        ))}
        <div className="row"><button className="btn sm" onClick={() => setRows(rs => [...rs, { name: 'Nueva posición', riskPct: 1, group: '' }])}><Icon name="plus" /> Añadir posición</button></div>
        <NumField label="Límite de riesgo total" suffix="%" value={limit} onChange={setLimit} min={0.1} max={100} />
      </div>
      <div className="stack">
        <Out items={[['Riesgo total', pct(r.total / 100, 2), r.total > limit ? 'neg' : ''], ['Mayor concentración', r.groups[0] ? `${r.groups[0].group}: ${num(r.groups[0].risk, 2)} %` : '—', r.maxGroup > limit / 2 ? 'warn' : ''], ['Posiciones', String(rows.length)]]} />
        {r.total > limit && <div className="callout danger small"><p>El riesgo total supera tu límite. Si todas las posiciones tocan el stop a la vez perderías un {num(r.total, 2)} %.</p></div>}
        {r.groups.length > 0 && <BarChart data={r.groups.map(g => ({ label: g.group, value: g.risk }))} format={v => num(v, 2) + ' %'} ariaLabel="Riesgo por factor común" />}
        <Hyp>Suma simple de riesgos: supone el peor caso (todas las posiciones pierden a la vez). Agrupar por factor común (divisa, sector, activo) revela concentración oculta: dos pares contra el USD suelen moverse juntos. Para correlaciones medidas con datos se necesitará el Quant Lab (fase 5).</Hyp>
      </div>
    </div>
  )
}
