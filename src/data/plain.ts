/**
 * Explicaciones "en cristiano" que se muestran entre paréntesis la primera vez
 * que aparece un concepto en una lección (petición del usuario, 14-dic-2026).
 * Las formas más largas van primero para que "stop loss" gane a "stop".
 */
export interface PlainTerm { forms: string[]; plain: string }

export const PLAIN_TERMS: PlainTerm[] = [
  { forms: ['stop loss', 'stops', 'stop'], plain: 'el precio al que sales si la operación va mal, para no perder más' },
  { forms: ['take profit'], plain: 'el precio al que sales para recoger la ganancia' },
  { forms: ['bróker', 'brókers'], plain: 'la empresa que te deja comprar y vender, como un banco para invertir' },
  { forms: ['spreads', 'spread'], plain: 'la pequeña diferencia entre el precio de compra y el de venta; es un coste' },
  { forms: ['bid'], plain: 'el precio al que puedes vender' },
  { forms: ['ask'], plain: 'el precio al que puedes comprar' },
  { forms: ['apalancamiento', 'apalancadas', 'apalancada', 'apalancado'], plain: 'operar con más dinero del que tienes; multiplica ganancias y pérdidas' },
  { forms: ['margen'], plain: 'la parte de tu dinero que el bróker retiene como garantía' },
  { forms: ['derivados', 'derivado'], plain: 'un contrato que sube o baja con el precio de algo, sin que seas dueño de ese algo' },
  { forms: ['CFD'], plain: 'un tipo de derivado muy arriesgado con el que pierde dinero la mayoría de particulares' },
  { forms: ['futuro'], plain: 'un contrato para comprar o vender algo en una fecha futura a un precio fijado hoy' },
  { forms: ['liquidez', 'líquidos', 'líquido'], plain: 'lo fácil que es comprar o vender rápido sin mover el precio' },
  { forms: ['volatilidad', 'volátiles', 'volátil'], plain: 'cuánto y qué rápido se mueve el precio' },
  { forms: ['drawdown'], plain: 'cuánto ha bajado tu cuenta desde su punto más alto' },
  { forms: ['esperanza matemática', 'esperanza positiva', 'esperanza'], plain: 'lo que ganas o pierdes de media por operación si la repites muchas veces' },
  { forms: ['ratio beneficio/riesgo', 'R:R'], plain: 'cuánto puedes ganar comparado con lo que arriesgas' },
  { forms: ['tasa de acierto', 'acierto'], plain: 'el porcentaje de operaciones que salen ganadoras' },
  { forms: ['racha', 'rachas'], plain: 'varias operaciones seguidas con el mismo resultado' },
  { forms: ['deslizamiento', 'slippage'], plain: 'cuando la orden se ejecuta a un precio algo peor del que esperabas' },
  { forms: ['swap'], plain: 'lo que te cobran (o pagan) por mantener una operación abierta de un día para otro' },
  { forms: ['comisiones', 'comisión'], plain: 'lo que te cobra el bróker por cada operación' },
  { forms: ['pips', 'pip'], plain: 'la unidad mínima habitual en que se mide el movimiento de una divisa' },
  { forms: ['lotes', 'lote'], plain: 'un tamaño estándar de operación, como "una caja" de unidades' },
  { forms: ['tick'], plain: 'el movimiento más pequeño que puede dar un precio' },
  { forms: ['gap'], plain: 'un salto de precio sin pasar por los precios intermedios, por ejemplo de un día a otro' },
  { forms: ['posición corta', 'ir corto', 'cortas'], plain: 'apostar a que el precio baja' },
  { forms: ['posición larga', 'ir largo'], plain: 'comprar esperando que el precio suba' },
  { forms: ['posiciones', 'posición'], plain: 'una operación que tienes abierta' },
  { forms: ['tamaño de la posición', 'tamaño de posición'], plain: 'cuánto compras o vendes en una operación' },
  { forms: ['capital'], plain: 'el dinero total de tu cuenta' },
  { forms: ['liquidación', 'cierre por margen'], plain: 'cuando el bróker te cierra las operaciones a la fuerza porque te queda poco dinero' },
  { forms: ['custodia', 'custodiada', 'custodia'], plain: 'que alguien guarda tus activos a tu nombre' },
  { forms: ['activo financiero', 'activos', 'activo'], plain: 'cualquier cosa que se compra y vende en un mercado: acciones, divisas, oro…' },
  { forms: ['acciones', 'acción'], plain: 'un trocito de una empresa' },
  { forms: ['bonos', 'bono'], plain: 'un préstamo que haces a un gobierno o empresa a cambio de intereses' },
  { forms: ['divisas', 'divisa', 'Forex'], plain: 'monedas de distintos países, como el euro o el dólar' },
  { forms: ['materias primas'], plain: 'productos básicos como el petróleo, el oro o el trigo' },
  { forms: ['índices', 'índice'], plain: 'una cesta que resume cómo van muchas empresas juntas, como el IBEX 35' },
  { forms: ['capitalización bursátil', 'capitalización'], plain: 'lo que vale en bolsa una empresa entera' },
  { forms: ['contraparte'], plain: 'quien está al otro lado de tu operación' },
  { forms: ['orden a mercado'], plain: 'comprar o vender ya, al precio que haya' },
  { forms: ['orden limitada'], plain: 'comprar o vender solo a un precio que tú fijas, o mejor' },
  { forms: ['sesgo de supervivencia'], plain: 'fijarse solo en los que ganan porque los que pierden no hablan' },
  { forms: ['sesgo de confirmación'], plain: 'buscar solo lo que te da la razón' },
  { forms: ['sesgo de recencia'], plain: 'dar demasiada importancia a lo último que ha pasado' },
  { forms: ['sesgo de resultado', 'outcome bias'], plain: 'juzgar una decisión solo por si salió bien o mal' },
  { forms: ['FOMO'], plain: 'miedo a quedarte fuera de una subida' },
  { forms: ['overtrading'], plain: 'operar demasiado, más de lo que dice tu plan' },
  { forms: ['revenge trading'], plain: 'operar con rabia para recuperar una pérdida' },
  { forms: ['plan de trading', 'plan'], plain: 'tus reglas por escrito: cuándo entras, cuánto arriesgas y cuándo paras' },
  { forms: ['temporalidades', 'temporalidad'], plain: 'cuánto tiempo representa cada vela: 5 minutos, 1 hora, 1 día…' },
  { forms: ['soportes', 'soporte'], plain: 'una zona donde el precio ha dejado de bajar varias veces, como un suelo' },
  { forms: ['resistencias', 'resistencia'], plain: 'una zona donde el precio ha dejado de subir varias veces, como un techo' },
  { forms: ['medias móviles', 'media móvil'], plain: 'la media de los últimos precios de cierre, dibujada como una línea suave' },
  { forms: ['RSI'], plain: 'un número del 0 al 100 que mide si últimamente han mandado las subidas o las bajadas' },
  { forms: ['MACD'], plain: 'un indicador que compara una media rápida del precio con una lenta' },
  { forms: ['ATR'], plain: 'cuánto se mueve de media el precio en cada vela' },
  { forms: ['bandas de Bollinger'], plain: 'dos líneas alrededor del precio que se separan cuando se mueve mucho' },
  { forms: ['pullback'], plain: 'una pequeña vuelta atrás del precio antes de seguir' },
  { forms: ['sobrecomprado', 'sobrevendido'], plain: 'que ha subido (o bajado) con mucha fuerza últimamente; no significa que vaya a girar' },
  { forms: ['inflación'], plain: 'la subida general de los precios: con el mismo dinero compras menos' },
  { forms: ['IPC'], plain: 'el índice que mide cuánto suben los precios en España' },
  { forms: ['tipos de interés'], plain: 'el precio del dinero: lo que cuesta pedir prestado' },
  { forms: ['banco central', 'bancos centrales'], plain: 'el banco que decide el precio del dinero de un país o zona' },
  { forms: ['BCE'], plain: 'el Banco Central Europeo, que decide los tipos de interés del euro' },
  { forms: ['PIB'], plain: 'el valor de todo lo que produce un país' },
  { forms: ['recesión'], plain: 'cuando la economía de un país se frena y produce menos' },
  { forms: ['PER'], plain: 'cuántos años de beneficios pagas al comprar una acción' },
  { forms: ['beneficio por acción'], plain: 'lo que gana la empresa dividido entre el número de acciones' },
  { forms: ['burbujas', 'burbuja'], plain: 'cuando un precio sube muchísimo más de lo que vale, por contagio' },
  { forms: ['velas', 'vela'], plain: 'cada barrita del gráfico, que resume cómo se movió el precio en un periodo' },
  { forms: ['nocional'], plain: 'el tamaño total de la operación, no solo el dinero que pones' },
  { forms: ['especular', 'especulación'], plain: 'comprar o vender buscando ganar con un cambio de precio' },
  { forms: ['muestra', 'muestras'], plain: 'el número de operaciones que tienes para sacar conclusiones' },
]

const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\/]/g, '\\$&')

const FORM_INDEX: { form: string; idx: number }[] = PLAIN_TERMS
  .flatMap((t, idx) => t.forms.map(form => ({ form, idx })))
  .sort((a, b) => b.form.length - a.form.length)

const RE = new RegExp(`(?<![\\p{L}\\d])(${FORM_INDEX.map(f => esc(f.form)).join('|')})(?![\\p{L}\\d])`, 'giu')

export type Piece = string | { text: string; plain: string }

/**
 * Parte un texto y marca la primera aparición de cada concepto no visto todavía.
 * No añade paréntesis si la frase ya lo está definiendo ("X es…", "X (…)", "X: …").
 * `seen` se comparte entre los párrafos de una misma lección.
 */
export function annotate(text: string, seen: Set<number>): Piece[] {
  const out: Piece[] = []
  let last = 0
  for (const m of text.matchAll(RE)) {
    const word = m[0]
    const entry = FORM_INDEX.find(f => f.form.toLowerCase() === word.toLowerCase())
    if (!entry || seen.has(entry.idx)) continue
    seen.add(entry.idx)
    const after = text.slice(m.index! + word.length, m.index! + word.length + 8)
    const before = text.slice(Math.max(0, m.index! - 20), m.index!)
    // La propia frase ya lo explica: «X es…», «X (…)», «X: …», «se llama X», «(X)».
    if (/^["”»]?\s*[(:]/.test(after) || /^["”»]?\s+(es|son)\s/.test(after) || /(llama|llamado|llamada|\()\s*["“«]?$/i.test(before)) continue
    out.push(text.slice(last, m.index!))
    out.push({ text: word, plain: PLAIN_TERMS[entry.idx].plain })
    last = m.index! + word.length
  }
  out.push(text.slice(last))
  return out.filter(p => p !== '')
}
