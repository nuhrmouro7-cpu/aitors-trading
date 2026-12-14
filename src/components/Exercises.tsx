import { useMemo, useState } from 'react'
import type { ExerciseId } from '../data/types'
import { NumField } from './ui'
import { LineChart } from './Chart'
import { eur, eurSigned, num, pct, rMult } from '../lib/format'
import { costImpact, expectancy, leverageMargin, lossStreakCurve, pipValue, positionSize, probLosingStreak, recoveryNeeded, riskReward, rng } from '../lib/risk'

import { FirstTradeEx, ClassifyTradingEx, ClassifyExpectationsEx, ClassifyAssetsEx, ClassifyBiasEx, RedFlagsEx, SupplyDemandEx, OrdersEx, VolatilityEx, PlanBuilderEx } from './Exercises2'
import { ClassifyStockNewsEx, IndexBasketEx, EtfCostsEx, ClassifyWaitEx, FxPairEx, ClassifyCommoditiesEx, ClassifyCryptoSafetyEx, ClassifyFactOpinionEx, SessionClockEx, CorrelationRiskEx, EsmaLimitsEx, OrderRoutineEx } from './Exercises3'
import { CandleBuilderEx, TimeframesEx, TrendSpotEx, RandomOrRealEx, SrLevelsEx, ClassifyBreakoutEx, ClassifyVolumeEx, ClassifyFearEx, MovingAverageEx, RsiLabEx, AtrStopEx, ClassifyIndicatorsEx } from './Exercises4'
import { InflationCalcEx, PerCalcEx, ClassifyRatesEx, ClassifyCycleEx, ClassifyNewsEx, ClassifyCalendarEx, ClassifySentimentEx, ScenarioBuilderEx } from './Exercises5'
import { CoinFlipsEx, SampleSizeEx, OverfitLabEx, ClassifyJudgmentEx, ClassifyRulesEx, PlanPageEx, JournalReviewEx, ReadyCheckEx, FutureLetterEx } from './Exercises6'

// Ejercicios interactivos incrustados en las lecciones. Todos usan el motor de cálculo probado.

export function Exercise({ id }: { id: ExerciseId }) {
  const map: Record<ExerciseId, () => React.ReactNode> = {
    'spread': SpreadEx, 'leverage': LeverageEx, 'longshort': LongShortEx, 'position-size': PositionEx, 'rr': RREx,
    'recovery': RecoveryEx, 'streak': StreakEx, 'expectancy': ExpectancyEx, 'decision-outcome': DecisionEx, 'pip': PipEx, 'costs': CostsEx,
    'first-trade': FirstTradeEx, 'classify-trading': ClassifyTradingEx, 'classify-expectations': ClassifyExpectationsEx, 'classify-assets': ClassifyAssetsEx,
    'classify-bias': ClassifyBiasEx, 'red-flags': RedFlagsEx, 'supply-demand': SupplyDemandEx, 'orders': OrdersEx, 'volatility': VolatilityEx, 'plan-builder': PlanBuilderEx,
    'classify-stock-news': ClassifyStockNewsEx, 'index-basket': IndexBasketEx, 'etf-costs': EtfCostsEx, 'classify-wait': ClassifyWaitEx, 'fx-pair': FxPairEx, 'classify-commodities': ClassifyCommoditiesEx,
    'classify-crypto-safety': ClassifyCryptoSafetyEx, 'classify-fact-opinion': ClassifyFactOpinionEx, 'session-clock': SessionClockEx, 'correlation-risk': CorrelationRiskEx, 'esma-limits': EsmaLimitsEx, 'order-routine': OrderRoutineEx,
    'candle-builder': CandleBuilderEx, 'timeframes': TimeframesEx, 'trend-spot': TrendSpotEx, 'random-or-real': RandomOrRealEx, 'sr-levels': SrLevelsEx, 'classify-breakout': ClassifyBreakoutEx,
    'classify-volume': ClassifyVolumeEx, 'classify-fear': ClassifyFearEx, 'moving-average': MovingAverageEx, 'rsi-lab': RsiLabEx, 'atr-stop': AtrStopEx, 'classify-indicators': ClassifyIndicatorsEx,
    'inflation-calc': InflationCalcEx, 'classify-rates': ClassifyRatesEx, 'classify-cycle': ClassifyCycleEx, 'classify-news': ClassifyNewsEx, 'per-calc': PerCalcEx, 'classify-calendar': ClassifyCalendarEx, 'classify-sentiment': ClassifySentimentEx, 'scenario-builder': ScenarioBuilderEx,
    'coin-flips': CoinFlipsEx, 'sample-size': SampleSizeEx, 'overfit-lab': OverfitLabEx, 'classify-judgment': ClassifyJudgmentEx, 'classify-rules': ClassifyRulesEx, 'plan-page': PlanPageEx, 'journal-review': JournalReviewEx, 'ready-check': ReadyCheckEx, 'future-letter': FutureLetterEx,
  }
  const C = map[id]
  return <div className="card flat" style={{ background: 'var(--bg-2)' }}><C /></div>
}

function Result({ items }: { items: [string, React.ReactNode, string?][] }) {
  return (
    <div className="grid g3 mt-s">
      {items.map(([l, v, tone]) => <div key={l}><div className="xs muted">{l}</div><div className={'num ' + (tone ?? '')} style={{ fontWeight: 700, fontSize: '1.1rem' }}>{v}</div></div>)}
    </div>
  )
}

function SpreadEx() {
  const [bid, setBid] = useState(1.085), [ask, setAsk] = useState(1.08512), [units, setUnits] = useState(100000)
  const spread = ask - bid
  return (
    <div>
      <h3>Calcula el coste del spread</h3>
      <div className="grid g3"><NumField label="Bid" value={bid} onChange={setBid} min={0} /><NumField label="Ask" value={ask} onChange={setAsk} min={0} /><NumField label="Unidades" value={units} onChange={setUnits} min={0} /></div>
      {ask <= bid ? <p className="field-error mt-s">El ask debe ser mayor que el bid.</p> :
        <Result items={[['Spread', num(spread, 5)], ['Spread en pips (0,0001)', num(spread / 0.0001, 1)], ['Coste al entrar (divisa cotizada)', num(spread * units, 2)]]} />}
    </div>
  )
}

function LeverageEx() {
  const [capital, setCapital] = useState(1000), [notional, setNotional] = useState(10000), [lev, setLev] = useState(30)
  const r = leverageMargin({ capital, notional, leverage: lev })
  return (
    <div>
      <h3>Simulador de apalancamiento</h3>
      <div className="grid g3"><NumField label="Capital" suffix="€" value={capital} onChange={setCapital} min={1} /><NumField label="Tamaño de la posición" suffix="€" value={notional} onChange={setNotional} min={1} /><NumField label="Apalancamiento máximo" suffix=":1" value={lev} onChange={setLev} min={1} max={500} /></div>
      {'error' in r ? <p className="field-error mt-s">{r.error}</p> :
        <Result items={[
          ['Margen bloqueado', eur(r.margin)],
          ['Apalancamiento efectivo', num(r.effectiveLeverage, 1) + ':1'],
          ['Pérdida por cada 1 % en contra', eur(r.lossPer1Pct), 'neg'],
          ['% en contra que se lleva todo tu capital', pct(r.movePctToLoseCapital, 2), 'neg'],
          ['% en contra hasta el cierre por margen (50 %)', pct(r.movePctToCloseOut, 2), 'warn'],
        ]} />}
    </div>
  )
}

function LongShortEx() {
  const [entry, setEntry] = useState(100), [exit, setExit] = useState(104), [qty, setQty] = useState(10)
  const long = (exit - entry) * qty, short = (entry - exit) * qty
  return (
    <div>
      <h3>Mismo movimiento, dos lados</h3>
      <div className="grid g3"><NumField label="Entrada" value={entry} onChange={setEntry} min={0} /><NumField label="Salida" value={exit} onChange={setExit} min={0} /><NumField label="Unidades" value={qty} onChange={setQty} min={0} /></div>
      <Result items={[['Resultado en largo', eurSigned(long), long >= 0 ? 'pos' : 'neg'], ['Resultado en corto', eurSigned(short), short >= 0 ? 'pos' : 'neg'], ['Movimiento', pct((exit - entry) / entry, 2)]]} />
    </div>
  )
}

function PositionEx() {
  const [capital, setCapital] = useState(10000), [risk, setRisk] = useState(1), [entry, setEntry] = useState(100), [stop, setStop] = useState(98)
  const r = positionSize({ capital, riskPct: risk, entry, stop, pointValue: 1, lotStep: 1 })
  return (
    <div>
      <h3>Calcula el tamaño (acciones)</h3>
      <div className="grid g4"><NumField label="Capital" suffix="€" value={capital} onChange={setCapital} min={1} /><NumField label="Riesgo" suffix="%" value={risk} onChange={setRisk} min={0.01} max={100} /><NumField label="Entrada" value={entry} onChange={setEntry} min={0} /><NumField label="Stop" value={stop} onChange={setStop} min={0} /></div>
      {'error' in r ? <p className="field-error mt-s">{r.error}</p> : <Result items={[['Riesgo (1 R)', eur(r.riskAmount)], ['Acciones', num(r.units, 0)], ['Riesgo real', eur(r.actualRisk)], ['Nominal', eur(r.notional)], ['Apalancamiento implícito', num(r.leverage, 2) + ':1']]} />}
    </div>
  )
}

function RREx() {
  const [entry, setEntry] = useState(100), [stop, setStop] = useState(95), [target, setTarget] = useState(110), [cost, setCost] = useState(0)
  const r = riskReward({ entry, stop, target, costPerUnit: cost })
  return (
    <div>
      <h3>Ratio beneficio/riesgo</h3>
      <div className="grid g4"><NumField label="Entrada" value={entry} onChange={setEntry} min={0} /><NumField label="Stop" value={stop} onChange={setStop} min={0} /><NumField label="Objetivo" value={target} onChange={setTarget} min={0} /><NumField label="Coste por unidad" value={cost} onChange={setCost} min={0} /></div>
      {'error' in r ? <p className="field-error mt-s">{r.error}</p> : <Result items={[['Operación', r.side === 'long' ? 'Compra' : 'Venta'], ['Ratio bruto', num(r.rr, 2)], ['Ratio neto', num(r.rrNet, 2)], ['Acierto mínimo (bruto)', pct(r.breakevenWinRate)], ['Acierto mínimo (neto)', pct(r.breakevenWinRateNet)]]} />}
    </div>
  )
}

function RecoveryEx() {
  const [dd, setDd] = useState(30)
  const need = recoveryNeeded(dd / 100)
  const curve = Array.from({ length: 19 }, (_, i) => recoveryNeeded((i * 5) / 100) * 100)
  return (
    <div>
      <h3>¿Cuánto hay que ganar para recuperar?</h3>
      <label className="field">Pérdida: <b style={{ color: 'var(--text)' }}>{dd} %</b><input type="range" min={1} max={90} value={dd} onChange={e => setDd(Number(e.target.value))} /></label>
      <Result items={[['Pérdida', pct(dd / 100, 0), 'neg'], ['Ganancia necesaria', pct(need, 1), 'warn'], ['Capital tras perder (de 10.000 €)', eur(10000 * (1 - dd / 100), 0)]]} />
      <LineChart series={[{ name: 'Ganancia necesaria', values: curve, color: 'var(--amber)' }]} format={v => num(v, 0) + ' %'} xLabel="Pérdida (×5 %)" ariaLabel="Ganancia necesaria según pérdida" height={180} />
    </div>
  )
}

function StreakEx() {
  const [cap, setCap] = useState(10000), [risk, setRisk] = useState(1), [n, setN] = useState(10), [wr, setWr] = useState(50)
  const curve = lossStreakCurve(cap, risk, n)
  const curve5 = lossStreakCurve(cap, 5, n)
  const p = probLosingStreak(wr / 100, Math.min(n, 100), 100)
  return (
    <div>
      <h3>Rachas de pérdidas</h3>
      <div className="grid g4"><NumField label="Capital" suffix="€" value={cap} onChange={setCap} min={1} /><NumField label="Riesgo por operación" suffix="%" value={risk} onChange={setRisk} min={0.1} max={50} /><NumField label="Pérdidas seguidas" value={n} onChange={v => setN(Math.round(v))} min={1} max={50} /><NumField label="Tasa de acierto" suffix="%" value={wr} onChange={setWr} min={1} max={99} /></div>
      <Result items={[['Capital final', eur(curve[curve.length - 1], 0)], ['Pérdida total', pct(1 - curve[curve.length - 1] / cap), 'neg'], [`P(racha ≥ ${n} en 100 operaciones)`, pct(p, 1), 'warn']]} />
      <LineChart series={[{ name: `${risk} %`, values: curve }, { name: '5 %', values: curve5, color: 'var(--red)', dashed: true }]} format={v => eur(v, 0)} xLabel="Pérdida nº" ariaLabel="Capital tras pérdidas seguidas" height={190} />
      <div className="legend"><span><i style={{ background: 'var(--green)' }} />Tu riesgo ({num(risk, 1)} %)</span><span><i style={{ background: 'var(--red)' }} />Comparación: 5 %</span></div>
    </div>
  )
}

function ExpectancyEx() {
  const [wr, setWr] = useState(40), [g, setG] = useState(2), [l, setL] = useState(1), [c, setC] = useState(0.05)
  const e = expectancy({ winRate: wr / 100, avgWinR: g, avgLossR: l, costR: c })
  return (
    <div>
      <h3>Esperanza matemática</h3>
      <div className="grid g4"><NumField label="Acierto" suffix="%" value={wr} onChange={setWr} min={0} max={100} /><NumField label="Ganancia media" suffix="R" value={g} onChange={setG} min={0} /><NumField label="Pérdida media" suffix="R" value={l} onChange={setL} min={0} /><NumField label="Costes por operación" suffix="R" value={c} onChange={setC} min={0} /></div>
      <Result items={[['Esperanza por operación', rMult(e), e > 0 ? 'pos' : 'neg'], ['En 100 operaciones', rMult(e * 100), e > 0 ? 'pos' : 'neg'], ['Con 1 R = 100 €', eurSigned(e * 100 * 100, 0), e > 0 ? 'pos' : 'neg']]} />
      <p className="xs muted mt-s" style={{ marginBottom: 0 }}>Es un valor medio a largo plazo. Con pocas operaciones el resultado real puede alejarse mucho.</p>
    </div>
  )
}

function DecisionEx() {
  const [seed, setSeed] = useState(1)
  const [n, setN] = useState(20)
  const res = useMemo(() => {
    const r = rng(seed)
    // Estrategia con ventaja: 55 % de acierto, +1 R / −1 R → esperanza +0,10 R
    const out: number[] = [0]
    for (let i = 0; i < n; i++) out.push(out[out.length - 1] + (r() < 0.55 ? 1 : -1))
    return out
  }, [seed, n])
  const final = res[res.length - 1]
  return (
    <div>
      <h3>Buena estrategia, resultados variables</h3>
      <p className="small muted">Estrategia con ventaja real: 55 % de acierto, gana 1 R o pierde 1 R (esperanza +0,10 R). Pulsa varias veces "Otra secuencia" y observa cuántas veces el resultado de corto plazo es negativo pese a ser una buena estrategia. <b>Datos ficticios generados al azar.</b></p>
      <div className="row"><NumField label="Operaciones" value={n} onChange={v => setN(Math.max(5, Math.min(500, Math.round(v))))} min={5} max={500} /><button className="btn" style={{ alignSelf: 'flex-end' }} onClick={() => setSeed(s => s + 1)}>Otra secuencia</button></div>
      <Result items={[['Resultado de esta secuencia', rMult(final, 0), final >= 0 ? 'pos' : 'neg'], ['Resultado esperado', rMult(0.1 * n, 1)], ['Secuencia nº', String(seed)]]} />
      <LineChart series={[{ name: 'R acumulado', values: res, color: final >= 0 ? 'var(--green)' : 'var(--red)' }]} baseline={0} format={v => num(v, 0) + ' R'} xLabel="Operación" ariaLabel="Resultado acumulado en R" height={180} />
    </div>
  )
}

function PipEx() {
  const [lots, setLots] = useState(0.1), [pips, setPips] = useState(25), [rate, setRate] = useState(1.085)
  const pvUsd = pipValue(lots, 100000, 0.0001, 1)
  const pvEur = pvUsd / rate
  return (
    <div>
      <h3>Valor del pip en EUR/USD</h3>
      <div className="grid g3"><NumField label="Lotes" value={lots} onChange={setLots} min={0.01} /><NumField label="Stop en pips" value={pips} onChange={setPips} min={0} /><NumField label="EUR/USD actual" value={rate} onChange={setRate} min={0.01} hint="Para convertir USD a €" /></div>
      <Result items={[['Valor del pip', num(pvUsd, 2) + ' USD'], ['Valor del pip en €', eur(pvEur)], ['Riesgo con ese stop', eur(pvEur * pips), 'neg']]} />
    </div>
  )
}

function CostsEx() {
  const [gross, setGross] = useState(0.15), [cost, setCost] = useState(0.08), [slip, setSlip] = useState(0.04), [n, setN] = useState(20)
  const r = costImpact(gross, cost, slip, n)
  return (
    <div>
      <h3>Impacto de los costes</h3>
      <div className="grid g4"><NumField label="Esperanza bruta" suffix="R" value={gross} onChange={setGross} /><NumField label="Spread + comisión" suffix="R" value={cost} onChange={setCost} min={0} /><NumField label="Deslizamiento" suffix="R" value={slip} onChange={setSlip} min={0} /><NumField label="Operaciones al mes" value={n} onChange={setN} min={0} /></div>
      <Result items={[['Esperanza neta', rMult(r.net), r.net > 0 ? 'pos' : 'neg'], ['Resultado mensual esperado', rMult(r.monthlyR, 1), r.monthlyR > 0 ? 'pos' : 'neg'], ['Parte de la ventaja que se comen los costes', Number.isFinite(r.costShare) ? pct(r.costShare, 0) : '—', 'warn']]} />
    </div>
  )
}
