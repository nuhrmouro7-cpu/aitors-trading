import { useMemo, useState } from 'react'
import { NumField, toast } from './ui'
import { LineChart } from './Chart'
import { eur, eurSigned, num, rMult } from '../lib/format'
import { positionSize } from '../lib/risk'
import { setState, useStore } from '../lib/store'
import { Icon } from './Icon'

/**
 * Ejercicios prácticos de las lecciones que no tenían uno (petición del usuario, 14-dic-2026).
 * Todos los precios son de práctica y se marcan como ficticios.
 */

const Fict = () => <span className="badge" style={{ marginLeft: 6 }}>Datos de práctica</span>

/* ---------- Clasificar: reutilizable ---------- */
export interface ClassifyItem { text: string; answer: string; why: string }
export function Classify({ title, intro, options, items }: { title: string; intro: string; options: string[]; items: ClassifyItem[] }) {
  const [picked, setPicked] = useState<Record<number, string>>({})
  const done = Object.keys(picked).length
  const right = items.filter((it, i) => picked[i] === it.answer).length
  return (
    <div>
      <h3>{title}</h3>
      <p className="small muted" style={{ marginTop: 0 }}>{intro}</p>
      <div className="stack" style={{ gap: 10 }}>
        {items.map((it, i) => {
          const p = picked[i]
          return (
            <div key={i} className="classify-item">
              <div>{it.text}</div>
              <div className="row mt-s">
                {options.map(o => (
                  <button key={o} className={'chip' + (p ? (o === it.answer ? ' ok' : o === p ? ' bad' : '') : '')} disabled={!!p} aria-pressed={p === o} onClick={() => setPicked(x => ({ ...x, [i]: o }))}>{o}</button>
                ))}
              </div>
              {p && <p className={'small ' + (p === it.answer ? 'pos' : 'neg')} style={{ margin: '6px 0 0' }}>{p === it.answer ? '✓ Bien. ' : `✗ Era «${it.answer}». `}<span className="muted">{it.why}</span></p>}
            </div>
          )
        })}
      </div>
      {done === items.length && <div className="row between mt-s"><b>{right} de {items.length} acertadas{right === items.length ? ' 🎉' : ''}</b><button className="btn ghost sm" onClick={() => setPicked({})}>Repetir</button></div>}
    </div>
  )
}

export function ClassifyTradingEx() {
  return <Classify title="¿Invertir, hacer trading o apostar?" intro="Lee cada situación y elige qué es." options={['Invertir', 'Trading', 'Apuesta']} items={[
    { text: 'Compra acciones de una empresa sólida para tenerlas 10 años y cobrar dividendos.', answer: 'Invertir', why: 'Largo plazo y basado en el valor de la empresa.' },
    { text: 'Compra el oro hoy con un plan escrito: stop en 2.300, objetivo en 2.380 y riesgo del 1 %.', answer: 'Trading', why: 'Corto plazo, con plan y riesgo controlado.' },
    { text: 'Mete la mitad de sus ahorros en una criptomoneda porque un amigo dice que "va a explotar".', answer: 'Apuesta', why: 'Sin plan, sin control del riesgo y por un rumor.' },
    { text: 'Tras perder 200 €, entra otra vez con el doble de tamaño para recuperar rápido.', answer: 'Apuesta', why: 'Operar para recuperar, subiendo tamaño, es conducta de apuesta.' },
    { text: 'Aporta 100 € al mes a un fondo indexado sin mirar el precio cada día.', answer: 'Invertir', why: 'Ahorro periódico a largo plazo.' },
  ]} />
}

export function ClassifyExpectationsEx() {
  return <Classify title="¿Objetivo realista o no?" intro="Para el primer año aprendiendo. Elige una opción en cada caso." options={['Realista', 'Poco realista']} items={[
    { text: 'Ganar 1.000 € al mes desde el principio.', answer: 'Poco realista', why: 'Un objetivo de dinero empuja a arriesgar de más. Al principio el objetivo es aprender.' },
    { text: 'Hacer 100 operaciones de práctica cumpliendo mi plan más del 90 % de las veces.', answer: 'Realista', why: 'Depende de ti y se puede medir.' },
    { text: 'No perder nunca una operación.', answer: 'Poco realista', why: 'Perder forma parte del juego incluso con una buena estrategia.' },
    { text: 'No arriesgar nunca más del 1 % por operación.', answer: 'Realista', why: 'Es una regla que controlas tú.' },
    { text: 'Duplicar la cuenta en un mes porque lo he visto en redes.', answer: 'Poco realista', why: 'En redes solo enseñan las ganancias (sesgo de supervivencia).' },
  ]} />
}

export function ClassifyAssetsEx() {
  return <Classify title="¿Eres el dueño o es un contrato?" intro="Decide si en cada caso tienes el activo de verdad o solo un contrato que sigue su precio." options={['Soy dueño', 'Es un contrato']} items={[
    { text: 'Compras 10 acciones de una empresa en tu bróker, sin apalancamiento.', answer: 'Soy dueño', why: 'Las acciones quedan a tu nombre.' },
    { text: 'Abres un CFD sobre el oro.', answer: 'Es un contrato', why: 'Un CFD es un derivado: ganas o pierdes con el precio, pero no tienes oro.' },
    { text: 'Compras un futuro del petróleo.', answer: 'Es un contrato', why: 'Es un acuerdo para comprar o vender en una fecha futura.' },
    { text: 'Compras participaciones de un ETF del S&P 500.', answer: 'Soy dueño', why: 'Eres dueño de las participaciones del fondo.' },
    { text: 'Compras un bono del Estado.', answer: 'Soy dueño', why: 'El bono es tuyo; es un préstamo que haces al Estado.' },
  ]} />
}

export function ClassifyBiasEx() {
  return <Classify title="¿Qué sesgo es?" intro="Cada frase es una trampa mental. Identifícala." options={['Confirmación', 'Recencia', 'Falacia del jugador', 'Exceso de confianza']} items={[
    { text: '"Llevo 4 pérdidas seguidas, la siguiente seguro que gana."', answer: 'Falacia del jugador', why: 'Cada operación es independiente; el pasado no cambia la siguiente.' },
    { text: '"Solo leo opiniones de gente que piensa que va a subir, como yo."', answer: 'Confirmación', why: 'Buscas solo lo que te da la razón.' },
    { text: '"Esta semana ha subido todos los días, así que seguirá subiendo."', answer: 'Recencia', why: 'Das demasiado peso a lo último que ha pasado.' },
    { text: '"He ganado 5 seguidas, voy a doblar el tamaño, ya lo domino."', answer: 'Exceso de confianza', why: 'Una buena racha no cambia tus reglas de riesgo.' },
  ]} />
}

/* ---------- Detectar estafas ---------- */
export function RedFlagsEx() {
  const parts: { t: string; flag: boolean; why?: string }[] = [
    { t: '¡Hola! Soy Laura, gestora de inversiones.', flag: true, why: 'Contacto no pedido por WhatsApp o redes: típico de chiringuitos.' },
    { t: 'Nuestro sistema da un 8 % de rentabilidad garantizada al mes.', flag: true, why: 'Nadie puede garantizar rentabilidad. Es la señal más clara.' },
    { t: 'Puedes ver nuestras condiciones en la web.', flag: false },
    { t: 'Solo quedan 3 plazas, tienes que ingresar hoy.', flag: true, why: 'Meter prisa es una técnica de presión.' },
    { t: 'Yo opero por ti, solo dame acceso a tu cuenta.', flag: true, why: 'Nunca des tus claves a nadie.' },
    { t: 'Te enviaremos los documentos del contrato.', flag: false },
  ]
  const [sel, setSel] = useState<Set<number>>(new Set())
  const [checked, setChecked] = useState(false)
  const flags = parts.filter(p => p.flag).length
  const hits = parts.filter((p, i) => p.flag && sel.has(i)).length
  const wrong = parts.filter((p, i) => !p.flag && sel.has(i)).length
  return (
    <div>
      <h3>Detecta la estafa</h3>
      <p className="small muted" style={{ marginTop: 0 }}>Te llega este mensaje. Toca las frases que te parezcan señales de alarma y pulsa «Comprobar».</p>
      <div className="chat-fake">
        {parts.map((p, i) => (
          <button key={i} className={'fake-msg' + (sel.has(i) ? ' sel' : '') + (checked ? (p.flag ? ' flag' : sel.has(i) ? ' nope' : '') : '')}
            onClick={() => { if (!checked) setSel(s => { const n = new Set(s); if (n.has(i)) n.delete(i); else n.add(i); return n }) }}>
            {p.t}{checked && p.flag && <span className="small"><br />⚠ {p.why}</span>}
          </button>
        ))}
      </div>
      {!checked ? <button className="btn primary mt-s" onClick={() => setChecked(true)}>Comprobar</button> : (
        <div className="row between mt-s"><b>{hits} de {flags} señales encontradas{wrong ? ` · ${wrong} frase${wrong > 1 ? 's' : ''} normal${wrong > 1 ? 'es' : ''} marcada${wrong > 1 ? 's' : ''}` : ''}</b>
          <button className="btn ghost sm" onClick={() => { setSel(new Set()); setChecked(false) }}>Repetir</button></div>
      )}
      <p className="xs muted">Ante la duda, busca la entidad en la web de la CNMV antes de dar ningún dato.</p>
    </div>
  )
}

/* ---------- Tu primera operación de práctica ---------- */
export function FirstTradeEx() {
  const entry = 50
  const [stop, setStop] = useState(48), [target, setTarget] = useState(54), [price, setPrice] = useState(50), [qty, setQty] = useState(20)
  const valid = stop < entry && target > entry
  const hit = !valid ? null : price <= stop ? 'stop' : price >= target ? 'target' : null
  const exitPrice = hit === 'stop' ? stop : hit === 'target' ? target : price
  const pnl = (exitPrice - entry) * qty
  const R = valid ? (entry - stop) * qty : 0
  return (
    <div>
      <h3>Tu primera operación de práctica <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>Compras {qty} acciones a {eur(entry)}. Decide dónde sales si va mal (stop) y si va bien (objetivo). Luego mueve el precio.</p>
      <div className="grid g3"><NumField label="Stop" suffix="€" value={stop} onChange={setStop} min={1} /><NumField label="Objetivo" suffix="€" value={target} onChange={setTarget} min={1} /><NumField label="Acciones" value={qty} onChange={setQty} min={1} max={1000} /></div>
      {!valid ? <p className="field-error mt-s">El stop tiene que estar por debajo de {eur(entry)} y el objetivo por encima.</p> : <>
        <label className="field mt-s">Mueve el precio: <b className="num">{eur(price)}</b>
          <input type="range" min={40} max={60} step={0.5} value={price} onChange={e => setPrice(Number(e.target.value))} />
        </label>
        <div className={'callout ' + (hit === 'stop' ? 'danger' : hit === 'target' ? 'ok' : '')}>
          <p style={{ margin: 0 }}>{hit === 'stop' ? <>Ha tocado tu stop: sales a {eur(stop)}. Pierdes {eur(-pnl)}, que es exactamente lo que habías decidido arriesgar (−1 R). Bien hecho: pérdida controlada.</>
            : hit === 'target' ? <>¡Objetivo alcanzado! Sales a {eur(target)} y ganas {eur(pnl)} ({rMult(pnl / R)}).</>
            : <>La operación sigue abierta. Ahora mismo vas {eurSigned(pnl)} ({rMult(pnl / R)}).</>}</p>
        </div>
        <p className="xs muted">Arriesgas {eur(R)} (1 R). Si el objetivo está al doble de distancia que el stop, ganarías 2 R.</p>
      </>}
    </div>
  )
}

/* ---------- Mercado: oferta y demanda ---------- */
export function SupplyDemandEx() {
  const [price, setPrice] = useState(100)
  const [hist, setHist] = useState<number[]>([100])
  const [buyers, setBuyers] = useState(5), [sellers, setSellers] = useState(5)
  const move = (b: number, s: number) => {
    const nb = Math.max(1, buyers + b), ns = Math.max(1, sellers + s)
    const p = Math.max(1, Math.round((price * (1 + (nb - ns) * 0.004)) * 100) / 100)
    setBuyers(nb); setSellers(ns); setPrice(p); setHist(h => [...h, p].slice(-40))
  }
  return (
    <div>
      <h3>Tú mueves el mercado <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>Añade compradores o vendedores y mira qué hace el precio.</p>
      <div className="grid g2" style={{ alignItems: 'center' }}>
        <div className="stack" style={{ gap: 8 }}>
          <div className="row"><span className="small" style={{ width: 100 }}>Compradores</span><div className="sd-bar"><span className="up" style={{ width: Math.min(100, buyers * 5) + '%' }} /></div><b className="num">{buyers}</b></div>
          <div className="row"><span className="small" style={{ width: 100 }}>Vendedores</span><div className="sd-bar"><span className="down" style={{ width: Math.min(100, sellers * 5) + '%' }} /></div><b className="num">{sellers}</b></div>
          <div className="row">
            <button className="btn sm" onClick={() => move(3, 0)}>+ Compradores</button>
            <button className="btn sm" onClick={() => move(0, 3)}>+ Vendedores</button>
            <button className="btn ghost sm" onClick={() => { setPrice(100); setHist([100]); setBuyers(5); setSellers(5) }}>Reiniciar</button>
          </div>
          <div>Precio: <b className="num" style={{ fontSize: '1.3rem' }}>{eur(price)}</b></div>
        </div>
        {hist.length > 1 ? <LineChart series={[{ name: 'Precio', values: hist }]} baseline={100} format={v => eur(v)} xLabel="Paso" ariaLabel="Evolución del precio" /> : <p className="small muted">Pulsa un botón para empezar.</p>}
      </div>
      <p className="small mt-s">{buyers > sellers ? 'Hay más ganas de comprar que de vender: el precio sube.' : buyers < sellers ? 'Hay más ganas de vender que de comprar: el precio baja.' : 'Compradores y vendedores equilibrados: el precio apenas se mueve.'}</p>
    </div>
  )
}

/* ---------- Tipos de órdenes ---------- */
const PATH = [100, 100.6, 101.3, 100.8, 99.9, 99.2, 98.7, 99.4, 100.5, 101.6, 102.4, 101.9, 102.8, 103.5]
export function OrdersEx() {
  const [type, setType] = useState<'mercado' | 'limitada' | 'stop'>('limitada')
  const [level, setLevel] = useState(99)
  const exec = useMemo(() => {
    if (type === 'mercado') return { i: 0, p: PATH[0] }
    for (let i = 1; i < PATH.length; i++) {
      if (type === 'limitada' && PATH[i] <= level) return { i, p: level }
      if (type === 'stop' && PATH[i] >= level) return { i, p: PATH[i] }
    }
    return null
  }, [type, level])
  return (
    <div>
      <h3>¿Se ejecuta tu orden de compra? <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>El precio ahora está en {eur(PATH[0])}. Elige el tipo de orden y el precio, y mira qué pasa con este recorrido.</p>
      <div className="row">
        {(['mercado', 'limitada', 'stop'] as const).map(t => <button key={t} className="chip" aria-pressed={type === t} onClick={() => { setType(t); if (t === 'limitada') setLevel(99); if (t === 'stop') setLevel(102) }}>{t === 'mercado' ? 'A mercado' : t === 'limitada' ? 'Limitada' : 'Stop'}</button>)}
      </div>
      {type !== 'mercado' && <div style={{ maxWidth: 220 }} className="mt-s"><NumField label={type === 'limitada' ? 'Comprar como mucho a' : 'Comprar si sube hasta'} suffix="€" value={level} onChange={setLevel} min={90} max={110} /></div>}
      <div className="mt-s"><LineChart series={[{ name: 'Precio', values: PATH }]} baseline={type === 'mercado' ? undefined : level} format={v => eur(v)} xLabel="Minuto" ariaLabel="Recorrido del precio" /></div>
      {type === 'limitada' && level >= PATH[0] && <p className="small warn">Una limitada de compra se pone por debajo del precio actual: si la pones por encima, se ejecuta al momento.</p>}
      {type === 'stop' && level <= PATH[0] && <p className="small warn">Un stop de compra se pone por encima del precio actual: espera a que el precio suba hasta ahí.</p>}
      <div className={'callout ' + (exec ? 'ok' : 'warn')}>
        <p style={{ margin: 0 }}>{type === 'mercado' ? <>Se ejecuta al instante a {eur(PATH[0])} (o al precio que haya). Rápido, pero no eliges el precio.</>
          : exec ? <>Se ejecuta en el minuto {exec.i} a {eur(exec.p)}.</>
          : <>No se ejecuta: el precio nunca {type === 'limitada' ? 'bajó' : 'subió'} hasta {eur(level)}. {type === 'limitada' ? 'Con una limitada controlas el precio, pero puedes quedarte fuera.' : ''}</>}</p>
      </div>
      <p className="xs muted">Prueba: limitada a 99 € (compra barato si baja) y stop a 102 € (compra solo si confirma la subida).</p>
    </div>
  )
}

/* ---------- Volatilidad y tamaño ---------- */
export function VolatilityEx() {
  const [move, setMove] = useState(2)
  const capital = 10000, risk = 1, entry = 100
  const stopDist = move * 1.5
  const r = positionSize({ capital, riskPct: risk, entry, stop: entry - stopDist, pointValue: 1, lotStep: 1 })
  const units = 'error' in r ? 0 : r.units
  return (
    <div>
      <h3>Más movimiento, menos acciones <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>Cuenta de {eur(capital, 0)}, arriesgas el {risk} % ({eur(capital * risk / 100, 0)}). Una acción a {eur(entry, 0)}. Mueve cuánto se mueve normalmente al día.</p>
      <label className="field">Movimiento habitual al día: <b className="num">{eur(move)}</b>
        <input type="range" min={0.5} max={8} step={0.5} value={move} onChange={e => setMove(Number(e.target.value))} />
      </label>
      <div className="grid g3 mt-s">
        <div><div className="xs muted">Stop (1,5 × movimiento)</div><b className="num">{eur(entry - stopDist)}</b></div>
        <div><div className="xs muted">Acciones que puedes comprar</div><b className="num" style={{ fontSize: '1.3rem' }}>{num(units, 0)}</b></div>
        <div><div className="xs muted">Dinero puesto</div><b className="num">{eur(units * entry, 0)}</b></div>
      </div>
      <p className="small mt-s">{move >= 4 ? 'Activo muy movido: stop lejos y pocas acciones. Arriesgas lo mismo.' : move <= 1 ? 'Activo tranquilo: stop cerca y más acciones. Arriesgas lo mismo.' : 'Fíjate: cambie lo que cambie, si salta el stop pierdes lo mismo.'}</p>
    </div>
  )
}

/* ---------- Construye tu plan ---------- */
export function PlanBuilderEx() {
  const plan = useStore(s => s.psychology.plan)
  const [maxTrades, setMaxTrades] = useState(plan.maxTradesPerDay)
  const [riskPct, setRiskPct] = useState(plan.riskPerTradePct)
  const [stopAfter, setStopAfter] = useState(plan.stopAfterLosses)
  const [maxLossR, setMaxLossR] = useState(plan.maxLossPerDayR)
  const worstDay = Math.min(maxLossR, stopAfter, maxTrades) * riskPct
  const save = () => {
    setState(s => ({ ...s, psychology: { ...s.psychology, plan: { ...s.psychology.plan, maxTradesPerDay: maxTrades, riskPerTradePct: riskPct, stopAfterLosses: stopAfter, maxLossPerDayR: maxLossR, updatedAt: new Date().toISOString() } } }))
    toast('Plan guardado. Lo verás en Psicología → Plan de disciplina.')
  }
  return (
    <div>
      <h3>Escribe tus reglas</h3>
      <p className="small muted" style={{ marginTop: 0 }}>Decide ahora, con la cabeza fría, tus límites. Se guardan en tu plan de disciplina.</p>
      <div className="grid g2">
        <NumField label="Máximo de operaciones al día" value={maxTrades} onChange={setMaxTrades} min={1} max={20} />
        <NumField label="Riesgo por operación" suffix="%" value={riskPct} onChange={setRiskPct} min={0.1} max={5} />
        <NumField label="Paro después de X pérdidas seguidas" value={stopAfter} onChange={setStopAfter} min={1} max={10} />
        <NumField label="Pérdida máxima del día (en R)" suffix="R" value={maxLossR} onChange={setMaxLossR} min={1} max={10} />
      </div>
      <div className="callout mt-s">
        <p style={{ margin: 0 }}><b>Tu plan:</b> como mucho {maxTrades} operaciones al día, arriesgando el {num(riskPct, 1)} % en cada una. Si pierdo {stopAfter} seguidas o llego a −{maxLossR} R, paro hasta mañana.
          <br /><span className="small">Tu peor día posible: perder alrededor del <b>{num(worstDay, 1)} %</b> de la cuenta.</span></p>
      </div>
      {riskPct > 2 && <p className="small neg">Más del 2 % por operación es mucho para alguien que empieza.</p>}
      <button className="btn primary mt-s" onClick={save}><Icon name="save" /> Guardar mi plan</button>
    </div>
  )
}
