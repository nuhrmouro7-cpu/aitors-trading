import { useMemo, useState } from 'react'
import { NumField } from './ui'
import { LineChart } from './Chart'
import { eur, num } from '../lib/format'
import { Classify } from './Exercises2'

/**
 * Ejercicios del Nivel 2 (Los mercados por dentro). Todos los precios son de práctica
 * y se marcan como ficticios. Las reglas reales (horarios, límites de apalancamiento)
 * están citadas en las fuentes de cada lección.
 */

const Fict = () => <span className="badge" style={{ marginLeft: 6 }}>Datos de práctica</span>
const pctTxt = (v: number, d = 2) => `${v > 0 ? '+' : ''}${num(v, d)} %`
const usd = (v: number) => `${num(v, 2)} $`

/* ---------- Clasificar ---------- */
export function ClassifyStockNewsEx() {
  return <Classify title="¿Hacia dónde empuja la noticia?" intro="Lo más probable con cada noticia, en general. Ojo: el mercado a veces ya lo esperaba y reacciona al revés." options={['Empuja al alza', 'Empuja a la baja']} items={[
    { text: 'La empresa gana mucho más de lo que se esperaba este trimestre.', answer: 'Empuja al alza', why: 'Más beneficios de lo previsto suelen atraer compradores.' },
    { text: 'La empresa anuncia que reduce su previsión de ventas para el año que viene.', answer: 'Empuja a la baja', why: 'Peores expectativas futuras suelen hacer que la gente venda.' },
    { text: 'La empresa sube el dividendo y anuncia que recompra acciones propias.', answer: 'Empuja al alza', why: 'Reparte más dinero y reduce el número de acciones en circulación.' },
    { text: 'Un regulador abre una investigación por fraude a la empresa.', answer: 'Empuja a la baja', why: 'Más incertidumbre y posibles multas.' },
    { text: 'La empresa amplía capital: emite muchas acciones nuevas.', answer: 'Empuja a la baja', why: 'El beneficio se reparte entre más acciones (dilución).' },
  ]} />
}

export function ClassifyWaitEx() {
  return <Classify title="¿Entrar o esperar?" intro="Tu plan dice: solo entras si se cumplen tus reglas. Decide en cada caso." options={['Entrar', 'Esperar']} items={[
    { text: 'Llevas dos días sin operar y te aburres. El precio no cumple tu regla, pero "casi".', answer: 'Esperar', why: '"Casi" no es cumplir. El aburrimiento no es una señal.' },
    { text: 'Se cumplen todas tus reglas, el riesgo es el 1 % y has hecho la charla diaria.', answer: 'Entrar', why: 'Es exactamente lo que tu plan te pide hacer.' },
    { text: 'Una acción ha subido un 15 % hoy y todo el mundo habla de ella.', answer: 'Esperar', why: 'Entrar tarde por miedo a perdértelo (FOMO) suele salir caro.' },
    { text: 'Tu señal aparece, pero ya has llegado a tu límite de pérdidas del día.', answer: 'Esperar', why: 'El límite manda. Mañana habrá más oportunidades.' },
    { text: 'Tu señal aparece en tu horario, con el stop claro y el tamaño calculado.', answer: 'Entrar', why: 'Plan cumplido y riesgo controlado.' },
  ]} />
}

export function ClassifyCommoditiesEx() {
  return <Classify title="Materias primas: oferta y demanda" intro="¿Qué le pasa probablemente al precio?" options={['Sube', 'Baja']} items={[
    { text: 'Los grandes países productores de petróleo acuerdan producir menos.', answer: 'Sube', why: 'Menos oferta con la misma demanda: precio más alto.' },
    { text: 'Una sequía arruina buena parte de la cosecha de trigo.', answer: 'Sube', why: 'Hay menos trigo para vender.' },
    { text: 'La economía mundial se frena y las fábricas consumen menos cobre.', answer: 'Baja', why: 'Menos demanda de un metal industrial.' },
    { text: 'Se descubre un gran yacimiento nuevo de gas y empieza a producir.', answer: 'Baja', why: 'Más oferta disponible.' },
    { text: 'Un invierno muy frío dispara el uso de calefacción en Europa.', answer: 'Sube', why: 'Más demanda de gas en poco tiempo.' },
  ]} />
}

export function ClassifyCryptoSafetyEx() {
  return <Classify title="Cripto: ¿señal de alarma o buena práctica?" intro="Elige en cada situación." options={['Señal de alarma', 'Buena práctica']} items={[
    { text: 'Un desconocido por Instagram te promete duplicar tus criptos si se las envías.', answer: 'Señal de alarma', why: 'Es una estafa clásica. Nadie duplica dinero gratis.' },
    { text: 'Activas la verificación en dos pasos en la plataforma.', answer: 'Buena práctica', why: 'Protege tu cuenta aunque te roben la contraseña.' },
    { text: 'Te piden tu frase de recuperación (las 12 o 24 palabras) para "verificar tu cartera".', answer: 'Señal de alarma', why: 'Quien tiene esas palabras tiene tus criptos. Nunca se comparten.' },
    { text: 'Compruebas que la plataforma está autorizada para operar en la UE antes de abrir cuenta.', answer: 'Buena práctica', why: 'Con la normativa europea (MiCA) puedes comprobarlo en los registros oficiales.' },
    { text: 'Metes en una sola cripto un dinero que vas a necesitar el mes que viene.', answer: 'Señal de alarma', why: 'Es muy volátil: puede caer mucho justo cuando necesitas el dinero.' },
  ]} />
}

export function ClassifyFactOpinionEx() {
  return <Classify title="¿Hecho u opinión?" intro="Separar lo que se sabe de lo que alguien cree ayuda a no dejarse llevar." options={['Hecho', 'Opinión']} items={[
    { text: '"El IBEX 35 cerró ayer con una caída del 1,2 %."', answer: 'Hecho', why: 'Es un dato que se puede comprobar.' },
    { text: '"El IBEX va a subir mucho esta semana, lo tengo clarísimo."', answer: 'Opinión', why: 'Nadie sabe el futuro; es una predicción.' },
    { text: '"El banco central ha subido los tipos de interés un 0,25 %."', answer: 'Hecho', why: 'Es una decisión publicada.' },
    { text: '"Esta acción está barata, es imposible que baje más."', answer: 'Opinión', why: '"Barata" es una valoración, e "imposible" casi nunca es verdad en bolsa.' },
    { text: '"Mi stop está a 95 € y arriesgo 100 €."', answer: 'Hecho', why: 'Es tu plan, y lo controlas tú.' },
  ]} />
}

/* ---------- Índice de juguete ---------- */
const BASKET = [{ name: 'Empresa A', w: 0.5, start: 2 }, { name: 'Empresa B', w: 0.3, start: -1 }, { name: 'Empresa C', w: 0.2, start: -5 }]
export function IndexBasketEx() {
  const [moves, setMoves] = useState(BASKET.map(b => b.start))
  const index = BASKET.reduce((a, b, i) => a + b.w * moves[i], 0)
  return (
    <div>
      <h3>Mueve las empresas y mira el índice <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>Un índice de tres empresas. Cada una pesa distinto. Mueve cuánto sube o baja cada una hoy.</p>
      <div className="stack" style={{ gap: 8 }}>
        {BASKET.map((b, i) => (
          <label key={b.name} className="field">
            <span>{b.name} <span className="muted">(pesa el {b.w * 100} %)</span>: <b className={'num ' + (moves[i] >= 0 ? 'pos' : 'neg')}>{pctTxt(moves[i], 1)}</b></span>
            <input type="range" min={-10} max={10} step={0.5} value={moves[i]} aria-label={`Variación de ${b.name}`} onChange={e => setMoves(m => m.map((v, j) => j === i ? Number(e.target.value) : v))} />
          </label>
        ))}
      </div>
      <div className={'callout mt-s ' + (index >= 0 ? 'ok' : 'warn')}>
        <p style={{ margin: 0 }}>El índice se mueve <b className="num">{pctTxt(index)}</b>. {Math.abs(moves[0]) > Math.abs(moves[1]) + Math.abs(moves[2]) ? 'Fíjate: la empresa A, que pesa la mitad, manda en el resultado.' : 'Cada empresa aporta su movimiento multiplicado por su peso.'}</p>
      </div>
      <button className="btn ghost sm mt-s" onClick={() => setMoves(BASKET.map(b => b.start))}>Volver al ejemplo de la lección</button>
    </div>
  )
}

/* ---------- Coste de un fondo a largo plazo ---------- */
function grow(monthly: number, years: number, annualPct: number, terPct: number): number[] {
  const r = (annualPct - terPct) / 100 / 12
  const out = [0]
  let v = 0
  for (let m = 1; m <= years * 12; m++) { v = v * (1 + r) + monthly; if (m % 12 === 0) out.push(v) }
  return out
}
export function EtfCostsEx() {
  const [ret, setRet] = useState(5)
  const [cheap, setCheap] = useState(0.2)
  const [dear, setDear] = useState(1.5)
  const monthly = 100, years = 20
  const a = useMemo(() => grow(monthly, years, ret, cheap), [ret, cheap])
  const b = useMemo(() => grow(monthly, years, ret, dear), [ret, dear])
  const diff = a[a.length - 1] - b[b.length - 1]
  return (
    <div>
      <h3>Lo que se come una comisión en 20 años <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>100 € al mes durante 20 años ({eur(monthly * 12 * years, 0)} aportados). La rentabilidad es un <b>supuesto</b> para comparar, no una promesa: puede ser mayor, menor o negativa.</p>
      <div className="grid g3">
        <NumField label="Rentabilidad supuesta al año" suffix="%" value={ret} onChange={setRet} min={-5} max={12} />
        <NumField label="Comisión fondo barato" suffix="% al año" value={cheap} onChange={setCheap} min={0} max={5} />
        <NumField label="Comisión fondo caro" suffix="% al año" value={dear} onChange={setDear} min={0} max={5} />
      </div>
      <div className="mt-s"><LineChart series={[{ name: `Comisión ${num(cheap, 2)} %`, values: a }, { name: `Comisión ${num(dear, 2)} %`, values: b }]} format={v => eur(v, 0)} xLabel="Año" ariaLabel="Valor acumulado con cada comisión" /></div>
      <div className="grid g3 mt-s">
        <div><div className="xs muted">Fondo barato</div><b className="num">{eur(a[a.length - 1], 0)}</b></div>
        <div><div className="xs muted">Fondo caro</div><b className="num">{eur(b[b.length - 1], 0)}</b></div>
        <div><div className="xs muted">Diferencia</div><b className={'num ' + (diff >= 0 ? 'pos' : 'neg')} style={{ fontSize: '1.2rem' }}>{eur(diff, 0)}</b></div>
      </div>
      <p className="xs muted">Cálculo simplificado: sin impuestos y con la misma rentabilidad todos los años, cosa que en la realidad no pasa.</p>
    </div>
  )
}

/* ---------- Comprar o vender un par de divisas ---------- */
export function FxPairEx() {
  const entry = 1.085
  const [side, setSide] = useState<'compra' | 'venta'>('compra')
  const [amount, setAmount] = useState(1000)
  const [exit, setExit] = useState(1.09)
  const usdPL = (side === 'compra' ? 1 : -1) * amount * (exit - entry)
  const eurPL = usdPL / exit
  return (
    <div>
      <h3>Opera el EUR/USD <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>Ahora 1 € cuesta {num(entry, 4)} $. Elige si compras o vendes euros, cuántos, y mueve el precio al que cierras.</p>
      <div className="row">
        <button className="chip" aria-pressed={side === 'compra'} onClick={() => setSide('compra')}>Comprar EUR/USD (el euro subirá)</button>
        <button className="chip" aria-pressed={side === 'venta'} onClick={() => setSide('venta')}>Vender EUR/USD (el euro bajará)</button>
      </div>
      <div className="grid g3 mt-s">
        <NumField label="Euros" suffix="€" value={amount} onChange={setAmount} min={1} max={100000} />
      </div>
      <label className="field mt-s">Precio al cerrar: <b className="num">{num(exit, 4)}</b>
        <input type="range" min={1.06} max={1.11} step={0.0005} value={exit} onChange={e => setExit(Number(e.target.value))} />
      </label>
      <div className="grid g3 mt-s">
        <div><div className="xs muted">Movimiento</div><b className="num">{num((exit - entry) * 10000, 0)} pips</b></div>
        <div><div className="xs muted">Resultado en dólares</div><b className={'num ' + (usdPL >= 0 ? 'pos' : 'neg')}>{usdPL >= 0 ? '+' : ''}{usd(usdPL)}</b></div>
        <div><div className="xs muted">En euros (al cambio final)</div><b className={'num ' + (eurPL >= 0 ? 'pos' : 'neg')} style={{ fontSize: '1.2rem' }}>{eurPL >= 0 ? '+' : ''}{eur(eurPL)}</b></div>
      </div>
      <p className="small mt-s">{Math.abs(usdPL) < 0.005 ? 'El precio no se ha movido: ni ganas ni pierdes (aparte de los costes).' : (usdPL > 0) ? `Aciertas la dirección: ${side === 'compra' ? 'el euro se ha fortalecido' : 'el euro se ha debilitado'}.` : `El precio fue en tu contra: ${side === 'compra' ? 'el euro se ha debilitado' : 'el euro se ha fortalecido'}.`} Sin apalancamiento, mover el precio de punta a punta cambia poco. Con apalancamiento 30:1 esos números se multiplicarían por 30.</p>
    </div>
  )
}

/* ---------- Reloj de sesiones (hora peninsular española, horario de invierno) ---------- */
interface Session { name: string; open: (h: number, weekday: boolean) => boolean; hours: string }
const inRange = (h: number, a: number, b: number) => a <= b ? h >= a && h < b : h >= a || h < b
const SESSIONS: Session[] = [
  { name: 'Bolsa española (BME)', open: (h, w) => w && inRange(h, 9, 17.5), hours: '9:00 – 17:30' },
  { name: 'Bolsa de Londres', open: (h, w) => w && inRange(h, 9, 17.5), hours: '9:00 – 17:30' },
  { name: 'Bolsa de Nueva York', open: (h, w) => w && inRange(h, 15.5, 22), hours: '15:30 – 22:00' },
  { name: 'Bolsa de Tokio', open: (h, w) => w && inRange(h, 1, 7.5) && !inRange(h, 3.5, 4.5), hours: '1:00 – 7:30 (pausa 3:30 – 4:30)' },
  { name: 'Divisas (Forex)', open: (_h, w) => w, hours: '24 h de lunes a viernes' },
  { name: 'Criptomonedas', open: () => true, hours: 'Siempre' },
]
const hhmm = (h: number) => `${Math.floor(h)}:${h % 1 ? '30' : '00'}`
export function SessionClockEx() {
  const [hour, setHour] = useState(18)
  const [weekday, setWeekday] = useState(true)
  const openCount = SESSIONS.filter(s => s.open(hour, weekday)).length
  return (
    <div>
      <h3>¿Qué está abierto a esta hora?</h3>
      <p className="small muted" style={{ marginTop: 0 }}>Hora peninsular española, en invierno. Mueve la hora y elige el día.</p>
      <div className="row">
        <button className="chip" aria-pressed={weekday} onClick={() => setWeekday(true)}>Lunes a viernes</button>
        <button className="chip" aria-pressed={!weekday} onClick={() => setWeekday(false)}>Sábado o domingo</button>
      </div>
      <label className="field mt-s">Hora: <b className="num" style={{ fontSize: '1.2rem' }}>{hhmm(hour)}</b>
        <input type="range" min={0} max={23.5} step={0.5} value={hour} onChange={e => setHour(Number(e.target.value))} />
      </label>
      <div className="stack mt-s" style={{ gap: 6 }}>
        {SESSIONS.map(s => {
          const o = s.open(hour, weekday)
          return (
            <div key={s.name} className="row between classify-item" style={{ padding: '8px 12px' }}>
              <span><b>{s.name}</b> <span className="xs muted">{s.hours}</span></span>
              <span className={'badge ' + (o ? 'green' : '')}>{o ? 'Abierto' : 'Cerrado'}</span>
            </div>
          )
        })}
      </div>
      <p className="small mt-s">{!weekday ? 'En fin de semana solo se mueven las criptomonedas (el Forex cierra del viernes por la noche al domingo por la noche).' : hour >= 15.5 && hour < 17.5 ? 'Europa y Nueva York abiertas a la vez: suele ser el rato con más movimiento.' : hour >= 22 || hour < 7 ? 'Madrugada en Europa: abierto, pero con poca actividad y spreads más amplios.' : `Hay ${openCount} mercados abiertos.`}</p>
      <p className="xs muted">En primavera y otoño hay unas semanas en que EE. UU. y Europa cambian la hora en fechas distintas y Nueva York abre a las 14:30. Los horarios exactos y festivos se miran en la web de cada bolsa.</p>
    </div>
  )
}

/* ---------- Riesgo correlacionado ---------- */
const POSITIONS = [
  { id: 'eurusd', label: 'Comprar EUR/USD', usd: -1, why: 'Ganas si el dólar se debilita' },
  { id: 'gbpusd', label: 'Comprar GBP/USD', usd: -1, why: 'Ganas si el dólar se debilita' },
  { id: 'usdchf', label: 'Vender USD/CHF', usd: -1, why: 'Ganas si el dólar se debilita' },
  { id: 'usdjpy', label: 'Comprar USD/JPY', usd: 1, why: 'Ganas si el dólar se fortalece' },
]
export function CorrelationRiskEx() {
  const [on, setOn] = useState<Record<string, boolean>>({ eurusd: true, gbpusd: true, usdchf: true })
  const chosen = POSITIONS.filter(p => on[p.id])
  const net = chosen.reduce((a, p) => a + p.usd, 0)
  const worst = Math.abs(net)
  return (
    <div>
      <h3>¿Cuántas ideas tienes en realidad? <Fict /></h3>
      <p className="small muted" style={{ marginTop: 0 }}>Cada operación arriesga el 1 % de la cuenta. Marca las que tendrías abiertas a la vez.</p>
      <div className="stack" style={{ gap: 6 }}>
        {POSITIONS.map(p => (
          <label key={p.id} className="checkline">
            <input type="checkbox" checked={!!on[p.id]} onChange={e => setOn(o => ({ ...o, [p.id]: e.target.checked }))} />
            <span><b>{p.label}</b> <span className="xs muted">· {p.why}</span></span>
          </label>
        ))}
      </div>
      <div className="grid g3 mt-s">
        <div><div className="xs muted">Operaciones</div><b className="num">{chosen.length}</b></div>
        <div><div className="xs muted">Riesgo sumado (si todas salen mal)</div><b className="num">{chosen.length} %</b></div>
        <div><div className="xs muted">Si el dólar da un giro fuerte</div><b className={'num ' + (worst >= 2 ? 'neg' : '')} style={{ fontSize: '1.2rem' }}>−{worst} %</b></div>
      </div>
      <div className={'callout mt-s ' + (worst >= 2 ? 'warn' : 'ok')}>
        <p style={{ margin: 0 }}>{worst >= 2 ? `${worst} operaciones dependen de lo mismo (el dólar). Es una sola idea con ${worst} veces el riesgo. Si tu límite es el 1 % por idea, quédate con una.` : chosen.length > 1 && net === 0 ? 'Unas apuestas compensan a otras: si el dólar se mueve, lo que pierdes en una lo ganas en otra. Riesgo bajo, pero también poca ganancia posible.' : 'Bien: no estás multiplicando el riesgo sobre la misma idea.'}</p>
      </div>
    </div>
  )
}

/* ---------- Límites de apalancamiento en CFD (ESMA / CNMV) ---------- */
const ESMA = [
  { asset: 'Par de divisas principal (EUR/USD…)', lev: 30 },
  { asset: 'Otras divisas, oro o índice principal (IBEX 35…)', lev: 20 },
  { asset: 'Otras materias primas o índices', lev: 10 },
  { asset: 'Acción de una empresa', lev: 5 },
  { asset: 'Criptomoneda', lev: 2 },
]
export function EsmaLimitsEx() {
  const [i, setI] = useState(3)
  const [money, setMoney] = useState(1000)
  const [drop, setDrop] = useState(10)
  const lev = ESMA[i].lev
  const size = money * lev
  const loss = Math.min(size * drop / 100, money)
  return (
    <div>
      <h3>¿Cuánto puedes mover con tu dinero en un CFD?</h3>
      <p className="small muted" style={{ marginTop: 0 }}>Límites máximos para clientes particulares en la UE. Elige el tipo de activo.</p>
      <div className="row">{ESMA.map((e, j) => <button key={e.asset} className="chip" aria-pressed={i === j} onClick={() => setI(j)}>{e.asset}</button>)}</div>
      <div className="grid g3 mt-s">
        <NumField label="Tu dinero de garantía" suffix="€" value={money} onChange={setMoney} min={1} max={1000000} />
        <NumField label="Si el precio va en tu contra" suffix="%" value={drop} onChange={setDrop} min={0} max={100} />
      </div>
      <div className="grid g3 mt-s">
        <div><div className="xs muted">Apalancamiento máximo</div><b className="num" style={{ fontSize: '1.3rem' }}>{lev}:1</b></div>
        <div><div className="xs muted">Posición máxima</div><b className="num">{eur(size, 0)}</b></div>
        <div><div className="xs muted">Pérdida con ese movimiento</div><b className="num neg">−{eur(loss, 0)}</b></div>
      </div>
      <div className={'callout mt-s ' + (loss >= money * 0.5 ? 'warn' : '')}>
        <p style={{ margin: 0 }}>{loss >= money ? 'Perderías toda la garantía. Gracias a la protección de saldo negativo no deberías más dinero al bróker, pero la cuenta quedaría a cero.' : loss >= money * 0.5 ? `Perderías el ${num(loss / money * 100, 0)} % de tu dinero. Ojo: el bróker cierra las posiciones cuando tu dinero cae a la mitad del margen exigido.` : `Perderías el ${num(loss / money * 100, 0)} % de tu dinero. Sin apalancamiento serían ${eur(money * drop / 100, 0)}.`}</p>
      </div>
      <p className="xs muted">Que sea el máximo legal no significa que haya que usarlo. Al empezar, lo prudente es usar poco o ninguno.</p>
    </div>
  )
}

/* ---------- Ordena tu rutina ---------- */
const ROUTINE = [
  'Charla diaria: cómo estoy hoy',
  'Repasar mi plan y mis límites',
  'Mirar si hay noticias importantes',
  'Buscar solo las señales de mi plan',
  'Lista de comprobación antes de entrar',
  'Apuntar la operación y cómo me sentí en el diario',
]
const SHUFFLED = [3, 0, 5, 1, 4, 2]
export function OrderRoutineEx() {
  const [order, setOrder] = useState<number[]>(SHUFFLED)
  const [checked, setChecked] = useState(false)
  const move = (pos: number, d: -1 | 1) => setOrder(o => { const n = [...o]; const t = pos + d; if (t < 0 || t >= n.length) return o; [n[pos], n[t]] = [n[t], n[pos]]; return n })
  const right = order.filter((v, i) => v === i).length
  return (
    <div>
      <h3>Ordena tu rutina de trading</h3>
      <p className="small muted" style={{ marginTop: 0 }}>Usa las flechas para poner los pasos en el orden correcto: antes, durante y después.</p>
      <ol className="stack" style={{ gap: 6, paddingLeft: 0, listStyle: 'none' }}>
        {order.map((v, pos) => (
          <li key={v} className="row between classify-item" style={{ padding: '8px 12px' }}>
            <span><b className="num">{pos + 1}.</b> {ROUTINE[v]} {checked && <span className={v === pos ? 'pos' : 'neg'}>{v === pos ? '✓' : '✗'}</span>}</span>
            <span className="row" style={{ gap: 4 }}>
              <button className="btn ghost sm" aria-label={`Subir «${ROUTINE[v]}»`} disabled={pos === 0} onClick={() => { setChecked(false); move(pos, -1) }}>↑</button>
              <button className="btn ghost sm" aria-label={`Bajar «${ROUTINE[v]}»`} disabled={pos === order.length - 1} onClick={() => { setChecked(false); move(pos, 1) }}>↓</button>
            </span>
          </li>
        ))}
      </ol>
      <div className="row mt-s">
        <button className="btn primary sm" onClick={() => setChecked(true)}>Comprobar</button>
        <button className="btn ghost sm" onClick={() => { setOrder(SHUFFLED); setChecked(false) }}>Desordenar otra vez</button>
      </div>
      {checked && <p className={'small mt-s ' + (right === ROUTINE.length ? 'pos' : '')}>{right === ROUTINE.length ? '¡Perfecto! Primero cómo estás y tu plan, luego operar solo con tus reglas, y al final el diario. 🎉' : `${right} de ${ROUTINE.length} en su sitio. Pista: lo primero es saber cómo estás tú, y lo último, apuntar.`}</p>}
    </div>
  )
}
