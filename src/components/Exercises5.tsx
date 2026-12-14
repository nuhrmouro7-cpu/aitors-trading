import { useMemo, useState } from 'react'
import { LineChart } from './Chart'
import { NumField } from './ui'
import { Classify } from './Exercises2'
import { eur, num } from '../lib/format'

/** Ejercicios del Nivel 4 (economía y noticias). */

/* ---------- Inflación y poder de compra ---------- */
export function InflationCalcEx() {
  const [amount, setAmount] = useState(10000)
  const [infl, setInfl] = useState(3)
  const [years, setYears] = useState(10)
  const values = useMemo(() => Array.from({ length: years + 1 }, (_, y) => amount / Math.pow(1 + infl / 100, y)), [amount, infl, years])
  const end = values[values.length - 1]
  const lost = amount - end
  return (
    <div>
      <h3>¿Cuánto vale tu dinero quieto con el tiempo?</h3>
      <p className="small muted" style={{ marginTop: 0 }}>El dinero no desaparece, pero compra menos. Mueve los números.</p>
      <div className="grid g3">
        <NumField label="Dinero guardado" suffix="€" value={amount} onChange={setAmount} min={1} max={10000000} />
        <NumField label="Inflación media al año" suffix="%" value={infl} onChange={setInfl} min={0} max={20} />
        <NumField label="Años" value={years} onChange={v => setYears(Math.round(v))} min={1} max={40} />
      </div>
      <div className="mt-s"><LineChart series={[{ name: 'Lo que puedes comprar (en euros de hoy)', values, color: 'var(--amber)' }]} format={v => eur(v, 0)} xLabel="Año" ariaLabel="Poder de compra con los años" /></div>
      <div className="grid g3 mt-s">
        <div><div className="xs muted">Billetes que tendrás</div><b className="num">{eur(amount, 0)}</b></div>
        <div><div className="xs muted">Lo que podrás comprar (en euros de hoy)</div><b className="num" style={{ fontSize: '1.2rem' }}>{eur(end, 0)}</b></div>
        <div><div className="xs muted">Poder de compra perdido</div><b className="num neg">−{eur(lost, 0)} ({num(lost / amount * 100, 0)} %)</b></div>
      </div>
      <p className="xs muted">Cálculo con la misma inflación todos los años; en la realidad cambia cada año.</p>
    </div>
  )
}

/* ---------- PER ---------- */
export function PerCalcEx() {
  const [priceA, setPriceA] = useState(20)
  const [epsA, setEpsA] = useState(2)
  const [priceB, setPriceB] = useState(60)
  const [epsB, setEpsB] = useState(2)
  const per = (p: number, e: number) => e > 0 ? p / e : NaN
  const a = per(priceA, epsA), b = per(priceB, epsB)
  const txt = (v: number) => Number.isFinite(v) ? num(v, 1) : 'no aplica'
  const bar = (v: number) => Number.isFinite(v) ? Math.min(100, v / 50 * 100) : 0
  return (
    <div>
      <h3>¿Cuántos años de beneficios pagas?</h3>
      <p className="small muted" style={{ marginTop: 0 }}>Dos empresas del mismo sector. Cambia el precio y lo que gana cada una por acción.</p>
      <div className="grid g2">
        {([['Empresa A', priceA, setPriceA, epsA, setEpsA, a], ['Empresa B', priceB, setPriceB, epsB, setEpsB, b]] as const).map(([name, p, setP, e, setE, v]) => (
          <div key={name} className="classify-item stack" style={{ gap: 8 }}>
            <b>{name}</b>
            <NumField label="Precio de la acción" suffix="€" value={p} onChange={setP} min={0.01} max={10000} />
            <NumField label="Beneficio por acción" suffix="€" value={e} onChange={setE} min={-1000} max={1000} />
            <div className="xs muted">PER</div>
            <b className="num" style={{ fontSize: '1.4rem' }}>{txt(v)}</b>
            <div style={{ height: 10, borderRadius: 6, background: 'var(--bg)', overflow: 'hidden' }}><div style={{ width: `${bar(v)}%`, height: '100%', background: v > 30 ? 'var(--amber)' : 'var(--green)' }} /></div>
          </div>
        ))}
      </div>
      <p className="small mt-s">{!Number.isFinite(a) || !Number.isFinite(b) ? 'Con pérdidas (beneficio cero o negativo) el PER no sirve para comparar.' : Math.abs(a - b) < 2 ? 'Las dos cuestan parecido respecto a lo que ganan.' : `Por la empresa ${a > b ? 'A' : 'B'} pagas ${num(Math.max(a, b) / Math.min(a, b), 1)} veces más años de beneficios. Solo tendría sentido si se espera que crezca mucho más.`}</p>
    </div>
  )
}

/* ---------- Clasificar ---------- */
export function ClassifyRatesEx() {
  return <Classify title="El BCE sube los tipos de interés" intro="¿Qué suele pasar? Ojo: son tendencias habituales, no leyes." options={['Suele subir', 'Suele bajar']} items={[
    { text: 'La cuota de una hipoteca a tipo variable.', answer: 'Suele subir', why: 'El préstamo se vuelve más caro.' },
    { text: 'El precio de los bonos que ya existían.', answer: 'Suele bajar', why: 'Los nuevos pagan más intereses, así que los viejos valen menos.' },
    { text: 'El euro frente al dólar (si la subida sorprende).', answer: 'Suele subir', why: 'Tipos más altos atraen dinero hacia esa moneda.' },
    { text: 'Las acciones de empresas con mucha deuda.', answer: 'Suele bajar', why: 'Pagarán más intereses y ganarán menos.' },
    { text: 'Lo que te paga el banco por una cuenta de ahorro.', answer: 'Suele subir', why: 'Con el tiempo, los depósitos se adaptan a tipos más altos.' },
  ]} />
}

export function ClassifyCycleEx() {
  return <Classify title="¿En qué fase está la economía?" intro="Lee cada situación y elige la fase." options={['Expansión', 'Recesión']} items={[
    { text: 'Las empresas contratan, baja el paro y las ventas crecen.', answer: 'Expansión', why: 'La economía crece y se crea empleo.' },
    { text: 'El PIB cae dos trimestres seguidos y sube el paro.', answer: 'Recesión', why: 'Es la definición habitual de recesión.' },
    { text: 'Las fábricas reducen turnos y las tiendas venden menos.', answer: 'Recesión', why: 'La actividad se está frenando.' },
    { text: 'Hay tanta demanda que faltan trabajadores y suben los precios.', answer: 'Expansión', why: 'Economía a tope, a menudo cerca del pico.' },
  ]} />
}

export function ClassifyNewsEx() {
  return <Classify title="¿Dato útil o ruido?" intro="Piensa en tu plan de trading de esta semana." options={['Dato útil', 'Ruido']} items={[
    { text: 'El calendario indica que el jueves a las 14:15 el BCE anuncia su decisión de tipos.', answer: 'Dato útil', why: 'Fecha y hora de un evento de alto impacto: te ayuda a planificar.' },
    { text: '"Un gurú asegura que el oro se va a disparar este mes."', answer: 'Ruido', why: 'Es una opinión, no un dato.' },
    { text: 'La empresa que sigues publica resultados mañana antes de la apertura.', answer: 'Dato útil', why: 'Puede haber un salto de precio: decide antes qué harás.' },
    { text: '"10 acciones que te harán rico en 2027."', answer: 'Ruido', why: 'Titular para que hagas clic; nadie sabe eso.' },
    { text: 'Un vídeo con música dramática dice que "viene el crash del siglo".', answer: 'Ruido', why: 'Busca asustarte; no te da información para tu plan.' },
  ]} />
}

export function ClassifyCalendarEx() {
  return <Classify title="Día de dato importante: ¿prudente o arriesgado?" intro="Hoy a las 14:30 sale el empleo de EE. UU. Tienes la cuenta de práctica abierta." options={['Prudente', 'Arriesgado']} items={[
    { text: 'Miras el calendario por la mañana y decides no abrir nada nuevo entre las 14:00 y las 15:00.', answer: 'Prudente', why: 'Evitas los saltos y los spreads amplios del dato.' },
    { text: 'Abres una operación a las 14:29 "para pillar el movimiento".', answer: 'Arriesgado', why: 'Es apostar a una moneda al aire con saltos y deslizamiento.' },
    { text: 'Tienes una operación abierta y la reduces a la mitad a las 14:00, como dice tu plan.', answer: 'Prudente', why: 'Decisión tomada con calma y según el plan.' },
    { text: 'Quitas el stop antes del dato para que "no te lo salten".', answer: 'Arriesgado', why: 'Sin stop, un salto fuerte puede hacer mucho daño.' },
  ]} />
}

export function ClassifySentimentEx() {
  return <Classify title="¿Miedo o euforia?" intro="¿Qué emoción domina el mercado en cada caso?" options={['Miedo', 'Euforia']} items={[
    { text: 'Tu vecino, que nunca había invertido, te pregunta cómo comprar la cripto de moda.', answer: 'Euforia', why: 'Cuando entra gente que nunca había invertido, el contagio está alto.' },
    { text: 'Las portadas hablan de "lunes negro" y la gente vende "antes de que sea tarde".', answer: 'Miedo', why: 'Ventas por pánico, a menudo en el peor momento.' },
    { text: '"Esta vez es diferente, los precios ya no pueden bajar."', answer: 'Euforia', why: 'Frase típica de las burbujas.' },
    { text: 'Nadie quiere oír hablar de bolsa después de meses de caídas.', answer: 'Miedo', why: 'Desánimo general tras las pérdidas.' },
  ]} />
}

/* ---------- Escenarios ---------- */
export function ScenarioBuilderEx() {
  const [txt, setTxt] = useState<Record<string, string>>({})
  const [done, setDone] = useState(false)
  const rows = [
    { id: 'up', label: 'Si el precio sube con fuerza y rompe tu zona…', ph: 'Ej.: entro solo si cierra por encima, con stop y 1 %.' },
    { id: 'down', label: 'Si el precio cae a tu zona de soporte…', ph: 'Ej.: espero a ver si rebota; si la rompe, no hago nada.' },
    { id: 'flat', label: 'Si se queda de lado sin hacer nada…', ph: 'Ej.: no opero y repaso una lección.' },
  ]
  const filled = rows.filter(r => (txt[r.id] ?? '').trim().length >= 5).length
  return (
    <div>
      <h3>Prepara tus tres escenarios</h3>
      <p className="small muted" style={{ marginTop: 0 }}>Imagina el activo que más te interesa. Escribe qué harías en cada caso, antes de que pase.</p>
      <div className="stack" style={{ gap: 10 }}>
        {rows.map(r => (
          <label key={r.id} className="field">{r.label}
            <textarea rows={2} maxLength={240} placeholder={r.ph} value={txt[r.id] ?? ''} onChange={e => { setDone(false); setTxt(t => ({ ...t, [r.id]: e.target.value })) }} />
          </label>
        ))}
      </div>
      <div className="row mt-s"><button className="btn primary sm" disabled={filled < rows.length} onClick={() => setDone(true)}>Ya tengo mis escenarios</button><span className="xs muted">{filled} de {rows.length} escritos</span></div>
      {done && <div className="callout ok mt-s"><p style={{ margin: 0 }}>¡Perfecto! Pase lo que pase, ya sabes qué hacer. Fíjate: en ningún escenario necesitas adivinar el futuro. Puedes copiarlos en tu cuaderno para la próxima sesión.</p></div>}
    </div>
  )
}
