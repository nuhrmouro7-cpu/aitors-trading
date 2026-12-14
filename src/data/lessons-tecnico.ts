import type { Lesson } from './types'

// Nivel 3 · Leer gráficos (análisis técnico). Definiciones canónicas de los indicadores
// y, en cada herramienta, qué dice la evidencia: el análisis técnico no predice el futuro.
const NISON = { name: 'Nison, S. (1991). Japanese Candlestick Charting Techniques. New York Institute of Finance.', note: 'Referencia clásica sobre velas japonesas.' }
const MURPHY = { name: 'Murphy, J. J. (1999). Technical Analysis of the Financial Markets. New York Institute of Finance.', note: 'Manual de referencia de análisis técnico.' }
const WILDER = { name: 'Wilder, J. W. (1978). New Concepts in Technical Trading Systems. Trend Research.', note: 'Definición original de RSI y ATR.' }
const BOLLINGER = { name: 'Bollinger, J. (2001). Bollinger on Bollinger Bands. McGraw-Hill.' }
const APPEL = { name: 'Appel, G. (2005). Technical Analysis: Power Tools for Active Investors. FT Press.', note: 'Autor del MACD.' }
const PARK_IRWIN = { name: 'Park, C.-H. e Irwin, S. H. (2007). What do we know about the profitability of technical analysis? Journal of Economic Surveys, 21(4).', url: 'https://doi.org/10.1111/j.1467-6419.2007.00519.x', note: 'Revisión de estudios: resultados mixtos y muy sensibles a costes y sesgos.' }
const LO = { name: 'Lo, A., Mamaysky, H. y Wang, J. (2000). Foundations of Technical Analysis. Journal of Finance, 55(4).', url: 'https://doi.org/10.1111/0022-1082.00265' }
const KAHNEMAN = { name: 'Kahneman, D. (2011). Pensar rápido, pensar despacio. Debate.', note: 'Sesgos y ver patrones en el azar.' }
const DOUGLAS = { name: 'Douglas, M. (2000). Trading in the Zone. New York Institute of Finance.' }
const STEENBARGER = { name: 'Steenbarger, B. (2009). The Daily Trading Coach. Wiley.' }

export const TECH_LESSONS: Lesson[] = [
  // ---------- Tema 10 · Leer un gráfico ----------
  {
    id: 'tec-velas',
    module: 'tecnico',
    title: 'Velas japonesas: lo que cuenta cada una',
    minutes: 12,
    objective: 'Leer una vela: dónde abrió, dónde cerró, hasta dónde llegó y qué te dice su forma.',
    simple: [
      'Un gráfico de velas resume el precio en trocitos de tiempo. Cada vela es un periodo: un día, una hora, cinco minutos… según lo que elijas.',
      'Cada vela cuenta cuatro precios: apertura (donde empezó), cierre (donde terminó), máximo (lo más alto) y mínimo (lo más bajo). En inglés se resume como OHLC.',
      'El cuerpo es el rectángulo entre la apertura y el cierre. Si es verde, el precio cerró más arriba de lo que abrió (subió); si es rojo, cerró más abajo (bajó).',
      'Las mechas son las líneas finas de arriba y abajo: enseñan hasta dónde llegó el precio y luego se dio la vuelta. Una mecha larga arriba significa que subió mucho pero los vendedores lo empujaron de vuelta.',
    ],
    technical: [
      'Las velas japonesas se popularizaron en Occidente con Steve Nison (1991). Hay muchos "patrones" con nombre (martillo, envolvente, doji…).',
      'Los estudios sobre patrones de velas por sí solos dan resultados débiles o que desaparecen al restar costes. Úsalas para leer qué pasó, no como predicción.',
    ],
    example: {
      title: 'Un día en una vela',
      body: [
        'Una acción abre a 100 €, sube hasta 106 €, baja hasta 99 € y cierra a 104 €.',
        'Su vela es verde (cerró por encima de la apertura), con cuerpo de 100 a 104, mecha de arriba hasta 106 y mecha de abajo hasta 99. Llegó a subir más, pero devolvió parte al final.',
      ],
    },
    exercise: 'candle-builder',
    mistakes: [
      'Confundir el color con "va a subir" o "va a bajar": la vela cuenta lo que ya pasó.',
      'Aprenderse decenas de patrones con nombre antes de entender lo básico.',
      'Mirar una vela sola, sin ver qué venía haciendo el precio antes.',
    ],
    summary: [
      'Cada vela: apertura, cierre, máximo y mínimo.',
      'Verde = cerró arriba; rojo = cerró abajo.',
      'Las mechas enseñan hasta dónde llegó el precio y se dio la vuelta.',
    ],
    glossary: ['vela-japonesa', 'gap'],
    questions: [
      { id: 'q-tve-1', type: 'mc', prompt: 'Una vela abre a 50 y cierra a 47. ¿De qué color es?', options: ['Verde', 'Roja', 'Depende del máximo', 'No tiene color'], answer: 1, explanation: 'Cerró por debajo de la apertura: bajó, así que es roja.', difficulty: 1 },
      { id: 'q-tve-2', type: 'tf', prompt: 'Una mecha larga hacia arriba indica que el precio llegó alto pero luego retrocedió.', answer: true, explanation: 'La mecha marca el máximo; el cuerpo, dónde terminó.', difficulty: 1 },
      { id: 'q-tve-3', type: 'tf', prompt: 'Una vela verde garantiza que la siguiente también subirá.', answer: false, explanation: 'Una vela cuenta lo que pasó, no lo que pasará.', difficulty: 1 },
    ],
    sources: [NISON, MURPHY, PARK_IRWIN],
  },
  {
    id: 'tec-temporalidades',
    module: 'tecnico',
    title: 'Temporalidades: el mismo precio visto de cerca o de lejos',
    minutes: 11,
    objective: 'Entender que un mismo activo puede parecer que sube o que baja según el tiempo de cada vela, y elegir una temporalidad que encaje con tu horario.',
    simple: [
      'La temporalidad es cuánto tiempo representa cada vela: 5 minutos, 1 hora, 1 día, 1 semana…',
      'Es como un mapa con zoom: de cerca ves cada calle (mucho detalle y mucho ruido); de lejos ves el camino entero.',
      'Por eso puede pasar que en velas de 5 minutos parezca que baja, mientras que en velas diarias lleva semanas subiendo. Las dos cosas son verdad a la vez.',
      'Para empezar suele ir mejor una temporalidad lenta (velas de 1 hora, 4 horas o diarias): hay menos ruido, menos decisiones y encaja con alguien que trabaja.',
    ],
    technical: [
      'El análisis multitemporal consiste en mirar una temporalidad mayor para el contexto (por ejemplo, diario) y una menor para el momento de entrar (por ejemplo, 1 hora).',
      'Cuanto menor es la temporalidad, más pesan los costes (spread y comisiones) frente al movimiento que buscas.',
    ],
    example: {
      title: 'Aitor y su horario',
      body: [
        'Aitor estudia por la tarde y no puede mirar la pantalla en el trabajo. Operar en velas de 5 minutos le obligaría a estar pegado al móvil.',
        'Con velas diarias, mira el gráfico una vez por la tarde, decide con calma y deja sus órdenes puestas. Su temporalidad encaja con su vida.',
      ],
    },
    exercise: 'timeframes',
    mistakes: [
      'Cambiar de temporalidad hasta encontrar una que te dé la razón.',
      'Empezar con velas de 1 minuto: mucho ruido y muchos costes.',
      'Elegir una temporalidad que no puedes seguir con tu horario.',
    ],
    summary: [
      'La temporalidad es el tiempo de cada vela.',
      'Un mismo precio puede subir en una y bajar en otra.',
      'Al empezar, temporalidades lentas y que encajen con tu horario.',
    ],
    glossary: ['temporalidad', 'vela-japonesa', 'spread'],
    questions: [
      { id: 'q-tte-1', type: 'tf', prompt: 'Un activo puede estar bajando en velas de 5 minutos y subiendo en velas diarias.', answer: true, explanation: 'Son vistas distintas del mismo precio: zoom cercano y lejano.', difficulty: 1 },
      { id: 'q-tte-2', type: 'mc', prompt: '¿Qué temporalidad suele encajar mejor con alguien que empieza y trabaja?', options: ['1 minuto', '5 minutos', 'Velas diarias o de 4 horas', 'Da igual'], answer: 2, explanation: 'Menos ruido, menos decisiones y se puede seguir fuera del trabajo.', difficulty: 1 },
      { id: 'q-tte-3', type: 'mc', prompt: 'En el análisis multitemporal, la temporalidad mayor sirve para…', options: ['Entrar más rápido', 'Ver el contexto general', 'Cobrar menos comisiones', 'Nada'], answer: 1, explanation: 'La mayor da el contexto; la menor, el momento de entrar.', difficulty: 2 },
    ],
    sources: [MURPHY],
  },
  {
    id: 'tec-tendencias',
    module: 'tecnico',
    title: 'Tendencia y rango: ¿hacia dónde va el precio?',
    minutes: 12,
    objective: 'Distinguir si el precio está en tendencia alcista, bajista o en rango (de lado) mirando sus máximos y mínimos.',
    simple: [
      'Hay tendencia alcista cuando el precio hace "escalones hacia arriba": cada subida llega más alto que la anterior y cada bajada se queda más arriba que la anterior.',
      'Hay tendencia bajista cuando pasa lo contrario: escalones hacia abajo, con máximos y mínimos cada vez más bajos.',
      'Y hay rango (o mercado lateral) cuando el precio va de lado, rebotando entre un techo y un suelo sin ir claramente a ningún sitio.',
      'Saber en cuál estás ayuda a no hacer tonterías, como apostar a que baja en plena subida fuerte. Pero ojo: una tendencia puede terminar en cualquier momento.',
    ],
    technical: [
      'La definición clásica (teoría de Dow) usa máximos y mínimos crecientes o decrecientes. La tendencia se considera rota cuando se pierde esa secuencia.',
      'Hay evidencia académica de "momentum" (lo que ha subido en los últimos meses tiende a seguir subiendo un tiempo) en muchos mercados, pero con fases de fuertes pérdidas.',
    ],
    example: {
      title: 'Escalones',
      body: [
        'El precio sube a 110, baja a 104, sube a 115, baja a 108, sube a 121. Máximos: 110, 115, 121 (más altos). Mínimos: 104, 108 (más altos). Es tendencia alcista.',
        'Si después baja a 103, por debajo del último mínimo (108), la escalera se ha roto: la tendencia está en duda.',
      ],
    },
    exercise: 'trend-spot',
    mistakes: [
      'Ver tendencia en tres velas sueltas.',
      'Pensar que una tendencia "ya ha subido mucho y tiene que bajar".',
      'Olvidar que la tendencia depende de la temporalidad que mires.',
    ],
    summary: [
      'Alcista: máximos y mínimos cada vez más altos.',
      'Bajista: máximos y mínimos cada vez más bajos.',
      'Rango: de lado, entre un techo y un suelo.',
    ],
    glossary: ['tendencia', 'rango-lateral', 'temporalidad'],
    questions: [
      { id: 'q-tten-1', type: 'mc', prompt: 'Máximos: 50, 54, 58. Mínimos: 47, 51. ¿Qué es?', options: ['Tendencia alcista', 'Tendencia bajista', 'Rango', 'No se puede saber nada'], answer: 0, explanation: 'Máximos y mínimos cada vez más altos.', difficulty: 1 },
      { id: 'q-tten-2', type: 'tf', prompt: 'Si un activo ha subido mucho, es seguro que pronto bajará.', answer: false, explanation: 'Nadie lo sabe. Las tendencias pueden durar más de lo que parece.', difficulty: 1 },
      { id: 'q-tten-3', type: 'mc', prompt: 'En un rango, el precio…', options: ['Sube sin parar', 'Va de lado entre un techo y un suelo', 'Siempre baja', 'No se mueve nada'], answer: 1, explanation: 'Rebota entre dos zonas sin una dirección clara.', difficulty: 1 },
    ],
    sources: [MURPHY, PARK_IRWIN],
  },
  {
    id: 'psi-ver-patrones',
    module: 'psicologia',
    title: 'Tu cerebro ve patrones donde no los hay',
    minutes: 9,
    objective: 'Darte cuenta de que el cerebro encuentra formas en cualquier gráfico, incluso en uno hecho al azar, y aprender a no fiarte de una sola "señal".',
    simple: [
      'Ahora que sabes leer velas y tendencias, empezarás a ver figuras por todas partes. Es normal: el cerebro está hecho para encontrar patrones, igual que vemos caras en las nubes.',
      'El problema es que en los gráficos también hay mucho azar. Un gráfico hecho lanzando una moneda puede parecer clavado a uno real, con sus tendencias, sus techos y sus suelos.',
      'Por eso un patrón "bonito" no es una prueba de nada. Lo que vale es una regla escrita que se ha probado muchas veces, con sus ganadoras y sus perdedoras.',
      'Cuando veas algo "clarísimo", pregúntate: ¿lo vería igual si no tuviera ganas de entrar? ¿Lo he probado antes en muchos casos?',
    ],
    technical: [
      'La tendencia a ver patrones en datos aleatorios se llama apofenia. Unida al sesgo de confirmación, hace que recordemos los aciertos y olvidemos los fallos.',
      'En estudios clásicos, traders con experiencia no distinguían bien gráficos reales de paseos aleatorios generados por ordenador.',
    ],
    example: {
      title: 'La moneda que dibuja gráficos',
      body: [
        'Si lanzas una moneda 100 veces y subes un escalón con cara y bajas uno con cruz, el dibujo resultante tendrá subidas, bajadas, techos y hasta "dobles suelos".',
        'Nadie pensaría que la moneda "sabe" algo. Esa es la idea: que algo parezca un patrón no significa que lo sea.',
      ],
    },
    exercise: 'random-or-real',
    mistakes: [
      'Entrar porque "se ve clarísimo" sin una regla escrita.',
      'Recordar solo las veces que el patrón funcionó.',
      'Buscar figuras hasta encontrar una que confirme lo que ya querías hacer.',
    ],
    summary: [
      'El cerebro ve patrones hasta en el azar.',
      'Un patrón bonito no es una prueba.',
      'Confía en reglas escritas y probadas muchas veces.',
    ],
    glossary: ['sesgo-de-confirmacion', 'plan-de-trading'],
    questions: [
      { id: 'q-pvp-1', type: 'tf', prompt: 'Un gráfico hecho al azar puede tener tendencias y "figuras" parecidas a uno real.', answer: true, explanation: 'El azar también dibuja rachas, techos y suelos.', difficulty: 1 },
      { id: 'q-pvp-2', type: 'mc', prompt: '¿Qué te protege mejor de ver patrones que no existen?', options: ['Mirar más gráficos', 'Una regla escrita y probada muchas veces', 'Fiarte de tu intuición', 'Operar más rápido'], answer: 1, explanation: 'La regla escrita no depende de tus ganas del momento.', difficulty: 1 },
      { id: 'q-pvp-3', type: 'open', prompt: '¿Qué pregunta te harás antes de entrar por un patrón que "se ve clarísimo"?', model: '¿Cumple mi regla escrita? ¿Lo vería igual si no tuviera ganas de entrar? ¿Cuántas veces lo he comprobado antes?', explanation: 'Frenar un segundo evita muchas entradas impulsivas.', difficulty: 1 },
    ],
    sources: [KAHNEMAN, LO],
  },

  // ---------- Tema 11 · Zonas y movimientos ----------
  {
    id: 'tec-soportes',
    module: 'tecnico',
    title: 'Soportes y resistencias: suelos y techos',
    minutes: 12,
    objective: 'Localizar zonas donde el precio se ha frenado varias veces y entender por qué pueden volver a importar.',
    simple: [
      'Un soporte es una zona donde el precio ha dejado de bajar varias veces: como un suelo. Allí aparecieron compradores.',
      'Una resistencia es una zona donde el precio ha dejado de subir varias veces: como un techo. Allí aparecieron vendedores.',
      'Son zonas, no líneas exactas. Se dibujan mejor como una franja que como una raya fina.',
      'Cuando un techo se rompe, a veces pasa a hacer de suelo (y al revés). Mucha gente se fija en esas zonas, y eso hace que a veces se cumplan. Otras veces, no.',
    ],
    technical: [
      'Cuantas más veces ha reaccionado el precio en una zona, y cuanto más visible es en temporalidades altas, más gente la vigila.',
      'Hay estudios que encuentran más órdenes acumuladas en números redondos (1,1000 en EUR/USD, 100 € en una acción).',
    ],
    example: {
      title: 'El suelo de los 95 €',
      body: [
        'Una acción ha bajado a 95 € tres veces este año y las tres ha rebotado. 95 € es un soporte.',
        'Aitor podría plantearse comprar cerca de 95 € con el stop un poco por debajo (por ejemplo, 92 €), porque si el suelo se rompe, su idea ya no vale.',
      ],
    },
    exercise: 'sr-levels',
    mistakes: [
      'Dibujar decenas de líneas hasta que el gráfico es una telaraña.',
      'Poner el stop justo en la línea, donde suele llegar el precio antes de rebotar.',
      'Creer que un soporte "no se puede romper".',
    ],
    summary: [
      'Soporte = suelo; resistencia = techo.',
      'Son zonas, no líneas exactas.',
      'Un techo roto puede pasar a ser suelo.',
    ],
    glossary: ['soporte', 'resistencia', 'stop-loss'],
    questions: [
      { id: 'q-tso-1', type: 'mc', prompt: 'El precio ha frenado su subida tres veces en 120 €. 120 € es…', options: ['Un soporte', 'Una resistencia', 'Una media móvil', 'Un gap'], answer: 1, explanation: 'Donde deja de subir es un techo: una resistencia.', difficulty: 1 },
      { id: 'q-tso-2', type: 'tf', prompt: 'Un soporte es un precio exacto que nunca se rompe.', answer: false, explanation: 'Es una zona aproximada y se puede romper.', difficulty: 1 },
      { id: 'q-tso-3', type: 'mc', prompt: 'Si compras cerca de un soporte, el stop suele ir…', options: ['Justo encima del soporte', 'Un poco por debajo del soporte', 'Muy lejos, sin relación', 'No hace falta stop'], answer: 1, explanation: 'Si el suelo se rompe claramente, tu idea ya no vale.', difficulty: 2 },
    ],
    sources: [MURPHY],
  },
  {
    id: 'tec-rupturas',
    module: 'tecnico',
    title: 'Rupturas, falsas rupturas y retrocesos',
    minutes: 12,
    objective: 'Saber qué es una ruptura, por qué muchas fallan y qué es un retroceso (pullback).',
    simple: [
      'Una ruptura es cuando el precio atraviesa un techo o un suelo que venía respetando. Parece la señal de que empieza un movimiento fuerte.',
      'Pero muchas rupturas fallan: el precio asoma por encima del techo, engancha a quienes compran con prisa y vuelve a caer dentro. A eso se le llama falsa ruptura.',
      'Un retroceso (pullback) es cuando, tras romper, el precio vuelve un poco hacia la zona rota antes de seguir. Algunos prefieren esperar a ese retroceso para entrar con un stop más cercano.',
      'No hay forma segura de saber si una ruptura es buena. Por eso siempre hay stop, tamaño pequeño y aceptación de que a veces te pillará una falsa.',
    ],
    technical: [
      'Esperar al cierre de la vela por encima del nivel filtra algunas falsas rupturas, a cambio de entrar más tarde y a peor precio.',
      'Métodos populares como Fibonacci, "Smart Money Concepts" o ICT ponen nombres nuevos a zonas y rupturas. No hay estudios rigurosos que demuestren que funcionen mejor; trátalos como formas de describir, no como ciencia.',
    ],
    example: {
      title: 'Tres caminos tras romper 100 €',
      body: [
        'Camino 1: rompe 100 y sigue hasta 110 (ruptura buena). Camino 2: rompe a 101 y vuelve a 96 (falsa ruptura). Camino 3: rompe a 103, vuelve a 100 y luego sigue a 108 (ruptura con retroceso).',
        'Quien compró con prisa a 101 en el camino 2 pierde; quien esperó el retroceso del camino 3 entró mejor. Nadie sabía de antemano cuál de los tres iba a pasar.',
      ],
    },
    exercise: 'classify-breakout',
    mistakes: [
      'Comprar en el primer segundo de la ruptura sin plan.',
      'Quitar el stop porque "seguro que es una falsa ruptura y vuelve".',
      'Creer que un método con nombre llamativo acierta siempre.',
    ],
    summary: [
      'Ruptura: el precio atraviesa un techo o un suelo.',
      'Muchas fallan: son falsas rupturas.',
      'Retroceso: vuelta a la zona rota antes de seguir.',
    ],
    glossary: ['ruptura', 'pullback', 'resistencia', 'soporte'],
    questions: [
      { id: 'q-tru-1', type: 'tf', prompt: 'Todas las rupturas de un techo terminan en una gran subida.', answer: false, explanation: 'Muchas son falsas rupturas y el precio vuelve dentro.', difficulty: 1 },
      { id: 'q-tru-2', type: 'mc', prompt: '¿Qué es un retroceso (pullback)?', options: ['Una comisión', 'La vuelta del precio a la zona rota antes de seguir', 'Un tipo de orden', 'Un índice'], answer: 1, explanation: 'Tras romper, el precio vuelve a "comprobar" la zona.', difficulty: 1 },
      { id: 'q-tru-3', type: 'mc', prompt: 'Esperar al cierre de la vela por encima del nivel…', options: ['Elimina el riesgo', 'Filtra algunas falsas rupturas, pero entras más tarde', 'No cambia nada', 'Garantiza la ganancia'], answer: 1, explanation: 'Todo filtro tiene un coste: aquí, peor precio de entrada.', difficulty: 2 },
    ],
    sources: [MURPHY, PARK_IRWIN],
  },
  {
    id: 'tec-volumen',
    module: 'tecnico',
    title: 'Volumen: cuánta gente está detrás del movimiento',
    minutes: 10,
    objective: 'Entender qué es el volumen y cómo ayuda a valorar si un movimiento tiene fuerza.',
    simple: [
      'El volumen es cuánto se ha negociado en cada vela: cuántas acciones, contratos o monedas han cambiado de manos. Suele verse como barras debajo del gráfico.',
      'Un movimiento con mucho volumen tiene a mucha gente detrás. Uno con poco volumen es más fácil que se dé la vuelta.',
      'Por ejemplo, una ruptura con volumen muy alto suele ser más creíble que una con volumen flojo. No es una garantía, es una pista más.',
      'En divisas (Forex) no hay un volumen central como en bolsa; lo que muestran muchos brókers es solo el de su propia plataforma.',
    ],
    technical: [
      'En bolsa y futuros el volumen es un dato del mercado organizado. En Forex al contado se suele usar el "volumen de ticks" (número de cambios de precio), que es solo una aproximación.',
      'El volumen tiende a ser mayor en la apertura y el cierre de la sesión, y en días de noticias.',
    ],
    example: {
      title: 'Dos rupturas',
      body: [
        'Una acción rompe su techo de 50 € con el triple de volumen de lo normal tras presentar buenos resultados: mucha gente está comprando.',
        'Otra rompe su techo un viernes por la tarde con la mitad de volumen de lo normal. Es más sospechosa: hay pocos compradores detrás.',
      ],
    },
    exercise: 'classify-volume',
    mistakes: [
      'Mirar el volumen en Forex como si fuera el de todo el mercado.',
      'Creer que mucho volumen siempre significa subida (también hay ventas con mucho volumen).',
      'Comparar el volumen de un día festivo con el de un día normal.',
    ],
    summary: [
      'Volumen = cuánto se negocia.',
      'Mucho volumen = mucha gente detrás del movimiento.',
      'Es una pista, no una garantía.',
    ],
    glossary: ['volumen', 'liquidez', 'ruptura'],
    questions: [
      { id: 'q-tvo-1', type: 'mc', prompt: '¿Qué ruptura suele ser más creíble?', options: ['La que tiene mucho volumen', 'La que tiene muy poco volumen', 'Da igual', 'La de los viernes'], answer: 0, explanation: 'Más volumen indica más participación.', difficulty: 1 },
      { id: 'q-tvo-2', type: 'tf', prompt: 'En Forex al contado, el volumen que ves en tu bróker es el de todo el mercado mundial.', answer: false, explanation: 'No hay volumen central; suele ser el de su plataforma o de ticks.', difficulty: 2 },
      { id: 'q-tvo-3', type: 'tf', prompt: 'Una caída con mucho volumen indica que mucha gente está vendiendo.', answer: true, explanation: 'El volumen mide participación en las dos direcciones.', difficulty: 1 },
    ],
    sources: [MURPHY],
  },
  {
    id: 'psi-miedo-entrar',
    module: 'psicologia',
    title: 'Miedo a apretar el botón',
    minutes: 9,
    objective: 'Reconocer el bloqueo de no entrar cuando tu plan sí lo dice, y tener herramientas para superarlo.',
    simple: [
      'A veces pasa lo contrario de la impaciencia: tu plan dice "entra" y tú no eres capaz. Esperas una confirmación más, y otra, hasta que el precio se va sin ti.',
      'Suele venir del miedo a perder, sobre todo después de unas cuantas pérdidas seguidas.',
      'Si el riesgo de cada operación es pequeño (el 1 %, o incluso menos mientras ganas confianza), una pérdida no te hace daño. Saberlo de verdad ayuda a apretar el botón.',
      'Recuerda: tu trabajo es seguir el plan. El resultado de una operación concreta no depende de ti.',
    ],
    technical: [
      'Tras rachas de pérdidas aumenta la aversión al riesgo y la tendencia a saltarse entradas válidas, lo que empeora el resultado porque te pierdes justo las operaciones que equilibran las rachas.',
      'Una técnica habitual es reducir el tamaño temporalmente (por ejemplo, a la mitad) en lugar de dejar de seguir el plan.',
    ],
    example: {
      title: 'La operación que no hizo',
      body: [
        'Tras tres pérdidas, Aitor ve una entrada que cumple todo su plan. Duda, espera "a ver si confirma" y el precio sube sin él.',
        'La próxima vez decide entrar con la mitad de tamaño y apuntar cómo se siente. Sigue el plan, y eso es lo que cuenta.',
      ],
    },
    exercise: 'classify-fear',
    mistakes: [
      'Pedir "una confirmación más" que no está en tu plan.',
      'Dejar de operar después de una racha en lugar de reducir tamaño.',
      'Medirte por el resultado de una operación y no por haber seguido el plan.',
    ],
    summary: [
      'No entrar cuando el plan lo dice también es saltarse el plan.',
      'Un riesgo pequeño hace que una pérdida no duela.',
      'Si tienes miedo, reduce tamaño en vez de parar.',
    ],
    glossary: ['racha', 'plan-de-trading', 'tamano-de-posicion'],
    questions: [
      { id: 'q-pme-1', type: 'tf', prompt: 'Si tu plan dice "entra" y no entras por miedo, también te estás saltando el plan.', answer: true, explanation: 'El plan se cumple en las dos direcciones: entrar y no entrar.', difficulty: 1 },
      { id: 'q-pme-2', type: 'mc', prompt: 'Tras varias pérdidas te da miedo entrar. ¿Qué ayuda?', options: ['Doblar el tamaño para recuperar', 'Reducir el tamaño temporalmente y seguir el plan', 'Dejar el stop fuera', 'Cambiar de estrategia cada día'], answer: 1, explanation: 'Menos tamaño = menos miedo, y sigues haciendo tu trabajo.', difficulty: 1 },
      { id: 'q-pme-3', type: 'open', prompt: 'Escribe una frase que te dirás cuando dudes delante de una entrada válida.', model: '"Mi trabajo es seguir el plan. El riesgo es pequeño y está aceptado. El resultado de esta operación no depende de mí."', explanation: 'Tener la frase preparada ayuda en el momento de duda.', difficulty: 1 },
    ],
    sources: [DOUGLAS, STEENBARGER],
  },

  // ---------- Tema 12 · Indicadores sin magia ----------
  {
    id: 'tec-medias',
    module: 'tecnico',
    title: 'Medias móviles: la línea que suaviza el precio',
    minutes: 11,
    objective: 'Entender qué es una media móvil, para qué se usa y por qué siempre va con retraso.',
    simple: [
      'Una media móvil es la media de los últimos cierres. La media de 20 sesiones, por ejemplo, suma los 20 últimos cierres y los divide entre 20. Cada día se recalcula: entra el nuevo y sale el más viejo.',
      'Dibujada en el gráfico, es una línea suave que quita el ruido y deja ver la dirección general.',
      'Uso sencillo: si el precio está por encima de una media larga (por ejemplo, la de 200 sesiones) y la media sube, el mercado lleva tiempo subiendo.',
      'Su pega: siempre llega tarde, porque mira hacia atrás. Cuanto más larga es la media, más suave pero más lenta.',
    ],
    technical: [
      'La media simple (SMA) pesa igual todos los cierres; la exponencial (EMA) da más peso a los recientes y reacciona antes.',
      'Los cruces de medias son reglas de seguimiento de tendencia: ganan en tendencias largas y pierden muchas veces en mercados laterales.',
    ],
    example: {
      title: 'Media de 3 días',
      body: [
        'Cierres: 10, 11, 12, 13. La media de 3 días el tercer día es (10 + 11 + 12) ÷ 3 = 11; el cuarto día, (11 + 12 + 13) ÷ 3 = 12.',
        'El precio va por 13, la media por 12: va detrás del precio. Eso es el "retraso".',
      ],
    },
    exercise: 'moving-average',
    mistakes: [
      'Pensar que la media "predice" algo: resume el pasado.',
      'Probar decenas de periodos hasta encontrar el que habría funcionado (eso es sobreajuste).',
      'Usar cruces de medias en mercados de lado.',
    ],
    summary: [
      'Media móvil = media de los últimos cierres.',
      'Suaviza el ruido y muestra la dirección.',
      'Siempre va con retraso; más larga = más lenta.',
    ],
    glossary: ['media-movil', 'tendencia'],
    questions: [
      { id: 'q-tme-1', type: 'num', prompt: 'Cierres: 20, 22, 24. ¿Cuánto vale la media de 3 sesiones?', answer: 22, tolerance: 0.01, unit: '€', explanation: '(20 + 22 + 24) ÷ 3 = 22.', difficulty: 1 },
      { id: 'q-tme-2', type: 'tf', prompt: 'Una media de 200 sesiones reacciona más rápido que una de 20.', answer: false, explanation: 'Cuanto más larga, más lenta.', difficulty: 1 },
      { id: 'q-tme-3', type: 'mc', prompt: '¿Dónde suelen funcionar peor los cruces de medias?', options: ['En tendencias largas', 'En mercados de lado (rango)', 'En velas diarias', 'Nunca fallan'], answer: 1, explanation: 'En rango, el precio cruza la media una y otra vez y da señales falsas.', difficulty: 2 },
    ],
    sources: [MURPHY, PARK_IRWIN],
  },
  {
    id: 'tec-rsi-macd',
    module: 'tecnico',
    title: 'RSI y MACD: medir la fuerza del movimiento',
    minutes: 12,
    objective: 'Leer el RSI y el MACD sin creer que dicen cuándo comprar o vender.',
    simple: [
      'El RSI es un número del 0 al 100 que compara las subidas recientes con las bajadas recientes. Si las subidas han sido mucho más fuertes, el RSI está alto; si han mandado las bajadas, está bajo.',
      'Mucha gente dice que por encima de 70 está "sobrecomprado" y por debajo de 30 "sobrevendido". Ojo: eso no significa que vaya a darse la vuelta. En una subida fuerte, el RSI puede quedarse por encima de 70 durante semanas.',
      'El MACD compara una media rápida con una lenta. Cuando la rápida está por encima, el precio viene acelerando hacia arriba; cuando está por debajo, hacia abajo.',
      'Los dos son formas de medir lo que el precio ya ha hecho. Ayudan a describir, pero no adivinan el futuro.',
    ],
    technical: [
      'RSI (Wilder, 1978): RSI = 100 − 100 ÷ (1 + subida media ÷ bajada media), con medias suavizadas de 14 periodos.',
      'MACD (Appel): EMA de 12 − EMA de 26, con una línea de señal que es la EMA de 9 del propio MACD.',
    ],
    example: {
      title: 'RSI en 80 y sigue subiendo',
      body: [
        'Una acción sube con fuerza tras buenos resultados y su RSI marca 80. Alguien vende en corto porque "está sobrecomprada".',
        'La acción sigue subiendo tres semanas más con el RSI por encima de 70. El RSI alto solo decía que había subido mucho, no que fuera a bajar.',
      ],
    },
    exercise: 'rsi-lab',
    mistakes: [
      'Vender solo porque el RSI está por encima de 70.',
      'Llenar el gráfico de indicadores que dicen lo mismo.',
      'Olvidar que todos se calculan con el precio pasado.',
    ],
    summary: [
      'RSI: del 0 al 100, compara subidas y bajadas recientes.',
      '"Sobrecomprado" no significa "va a bajar".',
      'MACD: compara una media rápida y una lenta.',
    ],
    glossary: ['rsi', 'macd', 'sobrecompra', 'media-movil'],
    questions: [
      { id: 'q-trm-1', type: 'tf', prompt: 'Un RSI por encima de 70 significa que el precio va a bajar seguro.', answer: false, explanation: 'Solo indica que ha subido con fuerza; puede seguir así semanas.', difficulty: 1 },
      { id: 'q-trm-2', type: 'mc', prompt: 'El RSI se mueve entre…', options: ['−1 y 1', '0 y 100', '0 y 1.000', 'No tiene límites'], answer: 1, explanation: 'Es un índice de 0 a 100.', difficulty: 1 },
      { id: 'q-trm-3', type: 'mc', prompt: 'El MACD compara…', options: ['Dos medias del precio, una rápida y una lenta', 'El volumen y el precio', 'El spread y la comisión', 'Dos activos distintos'], answer: 0, explanation: 'EMA de 12 menos EMA de 26.', difficulty: 2 },
    ],
    sources: [WILDER, APPEL, PARK_IRWIN],
  },
  {
    id: 'tec-atr-bollinger',
    module: 'tecnico',
    title: 'ATR y bandas de Bollinger: cuánto se mueve',
    minutes: 11,
    objective: 'Medir cuánto se mueve un activo y usarlo para poner el stop y calcular el tamaño.',
    simple: [
      'El ATR es el movimiento medio de cada vela, contando también los saltos entre una vela y la siguiente. Si el ATR diario del oro es 30 $, el oro se mueve de media unos 30 $ al día.',
      'Es muy práctico para el stop: si lo pones más cerca que el movimiento normal de un día, es fácil que salte por puro ruido. Muchos traders lo ponen a 1,5 o 2 veces el ATR.',
      'Y con el stop decidido, calculas el tamaño para arriesgar siempre lo mismo (lo viste en la lección de tamaño de posición).',
      'Las bandas de Bollinger son dos líneas alrededor de una media: se separan cuando el precio se mueve mucho y se juntan cuando está tranquilo. Sirven para ver de un vistazo si el mercado está nervioso.',
    ],
    technical: [
      'ATR (Wilder, 1978): media suavizada de 14 periodos del rango verdadero = máximo de (máximo − mínimo, |máximo − cierre anterior|, |mínimo − cierre anterior|).',
      'Bandas de Bollinger: media de 20 ± 2 desviaciones típicas. Que el precio toque la banda no es una señal por sí sola.',
    ],
    example: {
      title: 'Stop con ATR',
      body: [
        'Una acción a 50 € tiene un ATR de 1 €. Con un stop a 2 ATR, lo pones a 48 € (2 € de distancia).',
        'Con una cuenta de 10.000 € y un 1 % de riesgo (100 €), compras 100 ÷ 2 = 50 acciones. Si la acción fuera más movida (ATR de 2 €), el stop iría a 4 € y comprarías solo 25.',
      ],
    },
    exercise: 'atr-stop',
    mistakes: [
      'Poner el stop más cerca que el movimiento normal de un día.',
      'Mantener el mismo número de acciones aunque el activo se mueva el doble.',
      'Vender cada vez que el precio toca la banda de arriba.',
    ],
    summary: [
      'ATR = cuánto se mueve de media cada vela.',
      'Stop razonable: más allá del ruido normal (1,5–2 ATR).',
      'Más movimiento = stop más lejos y menos tamaño.',
    ],
    glossary: ['atr', 'bandas-de-bollinger', 'tamano-de-posicion', 'volatilidad'],
    questions: [
      { id: 'q-tat-1', type: 'num', prompt: 'Precio 80 €, ATR 2 €. Stop a 2 ATR por debajo de una compra. ¿Dónde va el stop?', answer: 76, tolerance: 0.01, unit: '€', explanation: '80 − 2 × 2 = 76 €.', difficulty: 1 },
      { id: 'q-tat-2', type: 'num', prompt: 'Arriesgas 100 € y tu stop está a 4 € de la entrada. ¿Cuántas acciones compras?', answer: 25, tolerance: 0.01, explanation: '100 ÷ 4 = 25 acciones.', difficulty: 2 },
      { id: 'q-tat-3', type: 'tf', prompt: 'Que el precio toque la banda de Bollinger superior es una señal fiable de venta.', answer: false, explanation: 'En tendencias fuertes el precio puede ir pegado a la banda mucho tiempo.', difficulty: 2 },
    ],
    sources: [WILDER, BOLLINGER],
  },
  {
    id: 'psi-menos-es-mas',
    module: 'psicologia',
    title: 'Menos es más: el exceso de análisis',
    minutes: 9,
    objective: 'Evitar llenar el gráfico de indicadores y quedarte con pocas herramientas que entiendas y uses siempre igual.',
    simple: [
      'Con todo lo que has aprendido en este nivel, es tentador poner diez indicadores a la vez. Parece que así sabrás más. En realidad, te confundirá más.',
      'Muchos indicadores dicen lo mismo con otro dibujo (casi todos salen del mismo precio). Y cuando se contradicen, acabas eligiendo el que te da la razón.',
      'Un buen gráfico para empezar puede ser muy simple: las velas, una media móvil para ver la dirección, tus zonas de soporte y resistencia, y el ATR para el stop.',
      'La seguridad no viene de tener más líneas, sino de seguir siempre la misma regla y anotar qué pasa.',
    ],
    technical: [
      'Más variables en una regla aumentan el riesgo de sobreajuste: algo que encaja muy bien con el pasado y falla con datos nuevos.',
      'La "parálisis por análisis" aparece cuando la cantidad de información supera la capacidad de decidir con calma.',
    ],
    example: {
      title: 'Dos pantallas',
      body: [
        'Pantalla 1: velas, 4 medias, RSI, MACD, Bollinger, Fibonacci y volumen. Cada uno dice una cosa. Aitor tarda 20 minutos y acaba sin entrar o entrando por intuición.',
        'Pantalla 2: velas, una media de 50, dos zonas marcadas y el ATR. En 3 minutos sabe si se cumple su regla o no.',
      ],
    },
    exercise: 'classify-indicators',
    mistakes: [
      'Añadir un indicador nuevo cada vez que pierdes una operación.',
      'Usar indicadores que no sabrías explicar con tus palabras.',
      'Cambiar de herramientas antes de tener suficientes operaciones apuntadas para juzgarlas.',
    ],
    summary: [
      'Más indicadores no es más información.',
      'Pocas herramientas que entiendas y uses siempre igual.',
      'Juzga tus reglas con muchas operaciones apuntadas, no con una.',
    ],
    glossary: ['plan-de-trading', 'media-movil', 'atr'],
    questions: [
      { id: 'q-pmm-1', type: 'tf', prompt: 'Poner más indicadores siempre mejora tus decisiones.', answer: false, explanation: 'Suelen repetir información y generan dudas y contradicciones.', difficulty: 1 },
      { id: 'q-pmm-2', type: 'mc', prompt: '¿Qué es el sobreajuste?', options: ['Ajustar mucho el stop', 'Una regla que encaja muy bien con el pasado pero falla con datos nuevos', 'Una comisión extra', 'Operar mucho'], answer: 1, explanation: 'Cuantas más piezas ajustas al pasado, más fácil es engañarte.', difficulty: 2 },
      { id: 'q-pmm-3', type: 'open', prompt: '¿Qué 3 o 4 herramientas tendrías en tu gráfico y para qué usarías cada una?', model: 'Velas (qué pasó), una media de 50 (dirección), zonas de soporte y resistencia (dónde entrar y salir) y ATR (dónde poner el stop).', explanation: 'Si puedes explicar para qué sirve cada una, las estás usando bien.', difficulty: 1 },
    ],
    sources: [KAHNEMAN, PARK_IRWIN],
  },
]
