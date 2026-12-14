import { useState } from 'react'
import { PageHead, Tabs, NumField, Disclaimer } from '../components/ui'
import { eur, eurSigned, num, pct } from '../lib/format'
import { pipValue } from '../lib/risk'
import { usePageContext } from '../lib/pageContext'
import { href } from '../lib/router'

const TABS = [{ id: 'pip', label: 'Valor del pip (Forex)' }, { id: 'pl', label: 'Beneficio / pérdida' }, { id: 'coste', label: 'Coste de una operación' }, { id: 'margen', label: 'Margen requerido' }] as const
type T = typeof TABS[number]['id']

function Out({ items }: { items: [string, string, string?][] }) {
  return <div className="grid g3 mt">{items.map(([l, v, t]) => <div key={l} className="card kpi flat"><div className="label">{l}</div><div className={'value ' + (t ?? '')} style={{ fontSize: '1.25rem' }}>{v}</div></div>)}</div>
}

export function CalculatorsPage() {
  const [t, setT] = useState<T>('pip')
  usePageContext({ section: 'Calculadoras financieras', detail: TABS.find(x => x.id === t)?.label })
  return (
    <div>
      <PageHead eyebrow="Práctica" title="Calculadoras financieras">Cálculos operativos rápidos. Para tamaño de posición, rachas y ruina usa el <a href={href('/riesgos')}>Centro de gestión de riesgos</a>.</PageHead>
      <Tabs tabs={[...TABS]} value={t} onChange={setT} />
      <div className="card" style={{ maxWidth: 900 }}>
        {t === 'pip' && <PipCalc />}
        {t === 'pl' && <PLCalc />}
        {t === 'coste' && <CostCalc />}
        {t === 'margen' && <MarginCalc />}
      </div>
      <div className="mt" style={{ maxWidth: 900 }}><Disclaimer compact /></div>
    </div>
  )
}

function PipCalc() {
  const [lots, setLots] = useState(1), [contract, setContract] = useState(100000), [jpy, setJpy] = useState(false), [quoteEur, setQuoteEur] = useState(0.92), [pips, setPips] = useState(20)
  const pip = jpy ? 0.01 : 0.0001
  const v = pipValue(lots, contract, pip, 1)
  return (
    <div>
      <h2>Valor del pip</h2>
      <div className="grid g3">
        <NumField label="Lotes" value={lots} onChange={setLots} min={0.01} /><NumField label="Tamaño del contrato" value={contract} onChange={setContract} min={1} hint="Lote estándar: 100.000" />
        <NumField label="Precio de la divisa cotizada en €" value={quoteEur} onChange={setQuoteEur} min={0.000001} hint="EUR/USD: 1 USD ≈ 1/EURUSD €. Si cotiza en EUR, 1" />
        <NumField label="Pips de movimiento" value={pips} onChange={setPips} min={0} />
        <label className="checkline" style={{ alignSelf: 'end' }}><input type="checkbox" checked={jpy} onChange={() => setJpy(j => !j)} />Par con yen (pip = 0,01)</label>
      </div>
      <Out items={[['Valor del pip (divisa cotizada)', num(v, 2)], ['Valor del pip en €', eur(v * quoteEur)], [`Movimiento de ${pips} pips en €`, eur(v * quoteEur * pips)]]} />
      <p className="xs muted mt">Fórmula: lotes × tamaño del contrato × tamaño del pip, convertido a euros con el precio de la divisa cotizada.</p>
    </div>
  )
}

function PLCalc() {
  const [side, setSide] = useState<'long' | 'short'>('long'), [entry, setEntry] = useState(50), [exit, setExit] = useState(53), [qty, setQty] = useState(100), [pv, setPv] = useState(1), [fees, setFees] = useState(4)
  const gross = (side === 'long' ? exit - entry : entry - exit) * qty * pv
  const net = gross - fees
  return (
    <div>
      <h2>Beneficio o pérdida de una posición</h2>
      <div className="row mb"><button className="chip" aria-pressed={side === 'long'} onClick={() => setSide('long')}>Largo (compra)</button><button className="chip" aria-pressed={side === 'short'} onClick={() => setSide('short')}>Corto (venta)</button></div>
      <div className="grid g3">
        <NumField label="Entrada" value={entry} onChange={setEntry} min={0} /><NumField label="Salida" value={exit} onChange={setExit} min={0} /><NumField label="Unidades" value={qty} onChange={setQty} min={0} />
        <NumField label="Valor por punto" suffix="€" value={pv} onChange={setPv} min={0} /><NumField label="Comisiones totales" suffix="€" value={fees} onChange={setFees} min={0} />
      </div>
      <Out items={[['Resultado bruto', eurSigned(gross), gross >= 0 ? 'pos' : 'neg'], ['Resultado neto', eurSigned(net), net >= 0 ? 'pos' : 'neg'], ['Variación del precio', pct(entry ? (exit - entry) / entry : 0, 2)]]} />
    </div>
  )
}

function CostCalc() {
  const [spread, setSpread] = useState(1.2), [pipEur, setPipEur] = useState(9.2), [comm, setComm] = useState(7), [slip, setSlip] = useState(0.5), [risk, setRisk] = useState(100)
  const total = spread * pipEur + comm + slip * pipEur
  return (
    <div>
      <h2>Coste total de una operación</h2>
      <div className="grid g3">
        <NumField label="Spread" suffix="pips" value={spread} onChange={setSpread} min={0} /><NumField label="Valor del pip" suffix="€" value={pipEur} onChange={setPipEur} min={0} />
        <NumField label="Comisión ida y vuelta" suffix="€" value={comm} onChange={setComm} min={0} /><NumField label="Deslizamiento estimado" suffix="pips" value={slip} onChange={setSlip} min={0} />
        <NumField label="Riesgo de la operación (1 R)" suffix="€" value={risk} onChange={setRisk} min={0.01} />
      </div>
      <Out items={[['Coste total', eur(total)], ['Coste en R', num(total / risk, 3) + ' R', 'warn'], ['Coste de 20 operaciones', eur(total * 20)]]} />
    </div>
  )
}

function MarginCalc() {
  const [units, setUnits] = useState(10000), [price, setPrice] = useState(1.085), [lev, setLev] = useState(30), [toEur, setToEur] = useState(0.9217)
  const notional = units * price * toEur
  return (
    <div>
      <h2>Margen requerido</h2>
      <div className="grid g2">
        <NumField label="Unidades" value={units} onChange={setUnits} min={0} /><NumField label="Precio" value={price} onChange={setPrice} min={0} />
        <NumField label="Apalancamiento" suffix=":1" value={lev} onChange={setLev} min={1} max={500} /><NumField label="Conversión a € del precio" value={toEur} onChange={setToEur} min={0} hint="1 si el precio ya está en €" />
      </div>
      <Out items={[['Valor nominal', eur(notional)], ['Margen requerido', eur(notional / lev)], ['Pérdida por 1 % en contra', eur(notional * 0.01), 'neg']]} />
    </div>
  )
}
