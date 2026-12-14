import type { Lesson } from './types'

// Nivel 2 · Los mercados por dentro. Datos que cambian comprobados el 14-dic-2026.
const CNMV = { name: 'CNMV — Portal del inversor: guías y fichas para el pequeño inversor.', url: 'https://www.cnmv.es' }
const BME_HOURS = { name: 'BME — Horarios de negociación del mercado continuo (SIBE).', url: 'https://bolsasymercados.es/bme-exchange/en/Trading/Trading-Hours' }
const ESMA_CFD = { name: 'ESMA — Decisión (UE) 2018/796 sobre restricciones a los CFD para clientes minoristas.', url: 'https://eur-lex.europa.eu/eli/dec/2018/796/oj' }
const CNMV_CFD = { name: 'CNMV — Resolución de 11 de julio de 2023 sobre comercialización de CFD y productos apalancados (resumen de CMS).', url: 'https://cms.law/en/esp/legal-updates/cnmv-approves-new-restrictive-measures-on-cfds-in-spain' }
const MICA = { name: 'Reglamento (UE) 2023/1114 relativo a los mercados de criptoactivos (MiCA).', url: 'https://eur-lex.europa.eu/eli/reg/2023/1114/oj' }
const BDE_CRIPTO = { name: 'Banco de España y CNMV — Comunicados conjuntos sobre los riesgos de las criptomonedas.', url: 'https://www.cnmv.es' }
const INVESTOR_GOV = { name: 'Investor.gov (SEC) — Guías sobre acciones, índices, fondos y ETFs.', url: 'https://www.investor.gov' }
const TALEB = { name: 'Taleb, N. N. (2001). ¿Existe la suerte? Las trampas del azar (Fooled by Randomness).', note: 'Libro de divulgación sobre azar e incertidumbre.' }
const DOUGLAS = { name: 'Douglas, M. (2000). Trading in the Zone. New York Institute of Finance.', note: 'Libro de divulgación sobre mentalidad probabilística.' }
const STEENBARGER = { name: 'Steenbarger, B. (2009). The Daily Trading Coach. Wiley.', note: 'Rutinas y autoentrenamiento del trader.' }

export const MARKET_LESSONS: Lesson[] = [
  // ---------- Tema 7 · Qué se puede operar ----------
  {
    id: 'mer-acciones',
    module: 'mercados',
    title: 'Acciones: comprar un trocito de empresa',
    minutes: 12,
    objective: 'Entender qué es una acción, por qué sube o baja su precio y qué riesgos tiene operar con empresas concretas.',
    simple: [
      'Una acción es una pequeña parte de una empresa. Si una empresa tiene un millón de acciones y compras mil, eres dueño del 0,1 %.',
      'El precio de una acción cambia cada segundo mientras la bolsa está abierta. Sube cuando hay más gente queriendo comprar que vender, y baja al revés. Lo que hace cambiar de opinión a la gente suele ser: los resultados de la empresa (si gana más o menos de lo esperado), noticias del sector, los tipos de interés y el ánimo general del mercado.',
      'Algunas empresas reparten parte de sus beneficios entre los accionistas: es el dividendo. No está garantizado; la empresa puede bajarlo o quitarlo.',
      'El gran riesgo de una sola acción es que dependes de una sola empresa. Un mal resultado o un escándalo pueden hacer que caiga mucho en un día, incluso abriendo con un hueco (gap) por debajo de tu stop.',
    ],
    technical: [
      'La capitalización es precio × número de acciones. El precio por sí solo no dice si una acción es "cara" o "barata": una acción de 5 € puede valer más (en total) que una de 500 €.',
      'Los días de presentación de resultados la volatilidad suele dispararse. Muchos traders prudentes reducen tamaño o no mantienen posiciones abiertas esos días.',
      'En los CFD sobre acciones individuales el apalancamiento máximo para minoristas en la UE es 5:1.',
    ],
    example: {
      title: 'Resultados peores de lo esperado',
      body: [
        'Una empresa cotiza a 40 €. Presenta resultados antes de que abra la bolsa: gana menos de lo que esperaba el mercado.',
        'A la mañana siguiente abre a 36 € (−10 %). Quien tenía el stop en 38 € no sale a 38 €: sale a 36 €, porque el precio nunca pasó por 38 €. Por eso el tamaño de la posición tiene que tener en cuenta estos sustos.',
      ],
    },
    exercise: 'classify-stock-news',
    mistakes: [
      'Pensar que una acción "barata" en euros es una ganga.',
      'Mantener una posición grande durante la presentación de resultados sin saberlo.',
      'Poner mucho dinero en una sola empresa porque "la conozco y me gusta".',
    ],
    summary: [
      'Una acción = un trocito de empresa.',
      'El precio se mueve por resultados, noticias, tipos de interés y ánimo del mercado.',
      'El riesgo de una sola empresa es alto: los gaps pueden saltarse tu stop.',
    ],
    glossary: ['activo-financiero', 'gap', 'capitalizacion', 'volatilidad'],
    questions: [
      { id: 'q-mac-1', type: 'mc', prompt: 'Una empresa tiene 1.000.000 de acciones y tú compras 10.000. ¿Qué parte de la empresa tienes?', options: ['0,1 %', '1 %', '10 %', '100 %'], answer: 1, explanation: '10.000 / 1.000.000 = 0,01 = 1 %.', difficulty: 1 },
      { id: 'q-mac-2', type: 'tf', prompt: 'El dividendo de una empresa está garantizado cada año.', answer: false, explanation: 'La empresa decide si reparte dividendo y cuánto. Puede bajarlo o eliminarlo.', difficulty: 1 },
      { id: 'q-mac-3', type: 'mc', prompt: 'Tu stop está en 38 € y la acción abre directamente a 36 € tras una mala noticia. ¿A qué precio sales aproximadamente?', options: ['A 38 €', 'A 36 €', 'No sales', 'A 40 €'], answer: 1, explanation: 'Con un gap, el stop se ejecuta al primer precio disponible, que es peor que el que habías puesto.', difficulty: 2 },
    ],
    sources: [CNMV, INVESTOR_GOV, ESMA_CFD],
  },
  {
    id: 'mer-indices',
    module: 'mercados',
    title: 'Índices: el termómetro de un mercado',
    minutes: 11,
    objective: 'Saber qué es un índice bursátil, cómo se calcula a grandes rasgos y cómo se puede operar con él.',
    simple: [
      'Un índice es una cesta de empresas que resume cómo va un mercado. El IBEX 35 agrupa las 35 empresas más negociadas de la bolsa española; el S&P 500, unas 500 grandes empresas de Estados Unidos.',
      'No todas las empresas pesan igual. En la mayoría de índices, las empresas más grandes pesan más: si la empresa más grande del índice cae mucho, arrastra al índice aunque otras suban.',
      'Un índice no se puede comprar directamente, porque es solo un número. Para operarlo se usan productos que lo siguen: fondos y ETFs (sin apalancamiento) o futuros y CFD (con apalancamiento).',
      'Operar un índice reparte el riesgo entre muchas empresas: un mal resultado de una sola afecta mucho menos que si tuvieras solo esa acción.',
    ],
    technical: [
      'La mayoría de índices son ponderados por capitalización ajustada por el capital que realmente cotiza (free float). Existen índices equiponderados, en los que todas las empresas pesan lo mismo.',
      'Hay índices "de precio" y "de rentabilidad total" (que suman los dividendos reinvertidos). Comparar uno con otro induce a error.',
      'En CFD, el apalancamiento máximo para minoristas en la UE es 20:1 en índices principales y 10:1 en los demás.',
    ],
    example: {
      title: 'Un índice de juguete',
      body: [
        'Un índice tiene tres empresas: A pesa el 50 %, B el 30 % y C el 20 %.',
        'Hoy A sube un 2 %, B baja un 1 % y C baja un 5 %. El índice se mueve: 0,5 × 2 + 0,3 × (−1) + 0,2 × (−5) = 1 − 0,3 − 1 = −0,3 %. Aunque la empresa más grande suba, el índice baja un poco.',
      ],
    },
    exercise: 'index-basket',
    mistakes: [
      'Creer que todas las empresas de un índice pesan igual.',
      'Pensar que un CFD sobre un índice es lo mismo que un fondo indexado: uno es apalancado y el otro no.',
    ],
    summary: [
      'Índice = cesta de empresas que resume un mercado.',
      'Las grandes pesan más (en la mayoría de índices).',
      'Se opera con fondos, ETFs, futuros o CFD que lo siguen.',
    ],
    glossary: ['capitalizacion', 'cfd', 'derivado'],
    questions: [
      { id: 'q-mid-1', type: 'tf', prompt: 'Se puede comprar el IBEX 35 directamente, igual que una acción.', answer: false, explanation: 'Es un número que resume una cesta. Se opera con productos que lo siguen (ETF, fondos, futuros, CFD).', difficulty: 1 },
      { id: 'q-mid-2', type: 'mc', prompt: 'En un índice ponderado por capitalización, ¿qué empresa influye más?', options: ['La que tiene la acción más cara', 'La más grande en valor de bolsa', 'La más antigua', 'Todas igual'], answer: 1, explanation: 'Pesa más la empresa con más valor en bolsa, no la de precio por acción más alto.', difficulty: 2 },
      { id: 'q-mid-3', type: 'num', prompt: 'A pesa 60 % y sube 1 %. B pesa 40 % y baja 2 %. ¿Cuánto se mueve el índice (en %)?', answer: -0.2, tolerance: 0.01, unit: '%', explanation: '0,6 × 1 + 0,4 × (−2) = 0,6 − 0,8 = −0,2 %.', difficulty: 2 },
    ],
    sources: [INVESTOR_GOV, ESMA_CFD, CNMV],
  },
  {
    id: 'mer-etf',
    module: 'mercados',
    title: 'Fondos y ETFs: muchos activos de una vez',
    minutes: 11,
    objective: 'Distinguir fondos indexados y ETFs, y entender por qué los costes importan tanto a largo plazo.',
    simple: [
      'Un fondo junta el dinero de muchas personas y lo invierte en muchos activos a la vez. Un fondo indexado copia un índice en lugar de intentar ganarle.',
      'Un ETF es un fondo que cotiza en bolsa como si fuera una acción: lo compras y lo vendes durante el día al precio del momento.',
      'Todos los fondos cobran una comisión anual, que se descuenta poco a poco del valor del fondo. Parece poco (un 0,2 % o un 1,5 %), pero año tras año la diferencia es enorme.',
      'Para un trader, los ETFs son una forma de operar un índice, un sector o una materia prima sin apalancamiento. Para el ahorro a largo plazo, muchos expertos recomiendan fondos indexados baratos.',
    ],
    technical: [
      'La comisión total anual se llama TER o gastos corrientes y aparece en el documento de datos fundamentales (KID) que el bróker debe darte.',
      'Algunos ETFs son "sintéticos" (replican con derivados) o "apalancados/inversos" (diseñados para un día). Estos últimos se comportan de forma muy distinta a lo esperado si se mantienen varios días: no son para empezar.',
      'En España, el traspaso entre fondos sin pagar impuestos hasta el reembolso no se aplica, en general, a los ETFs. Consulta la fiscalidad vigente con un profesional.',
    ],
    example: {
      title: 'La misma cartera con dos comisiones',
      body: [
        'Dos personas meten 100 € al mes durante 20 años en fondos que, antes de comisiones, se comportan igual. Una paga un 0,2 % al año; la otra un 1,5 %.',
        'Al final, la que paga menos tiene bastante más dinero. Prueba los números en el ejercicio: la rentabilidad que pongas es un supuesto para comparar, no una promesa.',
      ],
    },
    exercise: 'etf-costs',
    mistakes: [
      'Mirar solo la rentabilidad pasada y no la comisión.',
      'Comprar un ETF apalancado o inverso pensando que sirve para mantenerlo meses.',
    ],
    summary: [
      'Fondo = muchos activos de una vez. ETF = fondo que cotiza como una acción.',
      'La comisión anual parece pequeña pero pesa mucho con los años.',
      'Los ETFs apalancados o inversos no son para empezar.',
    ],
    glossary: ['comision', 'activo-financiero', 'inversion'],
    questions: [
      { id: 'q-met-1', type: 'tf', prompt: 'Un ETF se compra y vende en bolsa durante el día, como una acción.', answer: true, explanation: 'Esa es su principal diferencia con un fondo tradicional, que tiene un valor liquidativo al día.', difficulty: 1 },
      { id: 'q-met-2', type: 'mc', prompt: '¿Dónde se ve la comisión anual de un fondo o ETF?', options: ['En los anuncios', 'En el documento de datos fundamentales (KID)', 'En redes sociales', 'No se puede saber'], answer: 1, explanation: 'El KID es obligatorio y recoge costes y riesgos.', difficulty: 1 },
      { id: 'q-met-3', type: 'mc', prompt: '¿Qué tipo de ETF NO conviene a alguien que empieza?', options: ['Uno que copia el S&P 500', 'Uno apalancado diario', 'Uno de bonos', 'Uno de un índice europeo'], answer: 1, explanation: 'Los apalancados e inversos diarios se desvían mucho del índice si se mantienen varios días.', difficulty: 2 },
    ],
    sources: [CNMV, INVESTOR_GOV],
  },
  {
    id: 'psi-paciencia',
    module: 'psicologia',
    title: 'Paciencia: esperar tu momento',
    minutes: 9,
    objective: 'Aprender a no operar cuando no se cumple tu plan y a ver la espera como parte del trabajo.',
    simple: [
      'Ahora que sabes que se pueden operar acciones, índices, ETFs y muchas cosas más, aparece una tentación: saltar de un mercado a otro buscando acción.',
      'Un buen trader pasa mucho más tiempo esperando que operando. Su trabajo es esperar a que aparezca exactamente lo que su plan dice, y no hacer nada el resto del tiempo.',
      'No operar también es una decisión, y muchas veces la mejor. Cada operación que no cumple tu plan es dinero que regalas en costes y riesgo.',
      'Truco práctico: elige pocos mercados (uno o dos al principio) y conócelos bien, en lugar de mirar diez a la vez.',
    ],
    technical: [
      'La impaciencia aumenta la frecuencia de operaciones y con ella los costes; en estudios con inversores particulares, operar más se asocia a peores resultados netos (Barber y Odean).',
      'Una regla útil es definir por escrito qué tiene que pasar para entrar (condiciones) y no aceptar "casi".',
    ],
    example: {
      title: 'Dos días de Aitor',
      body: [
        'Lunes: su plan dice "compro solo si el precio vuelve a la zona de 95". No llega. No opera. Cierra la plataforma y repasa una lección. Día perfecto.',
        'Martes: se aburre, ve que el oro se mueve y entra sin plan. Sale con una pequeña pérdida y mucha frustración. El problema no fue la pérdida: fue entrar sin motivo.',
      ],
    },
    exercise: 'classify-wait',
    mistakes: [
      'Sentir que un día sin operar es un día perdido.',
      'Abrir muchos mercados para "encontrar algo".',
      'Aceptar entradas que "casi" cumplen el plan.',
    ],
    summary: [
      'Esperar es parte del trabajo.',
      'No operar es una decisión válida.',
      'Pocos mercados, bien conocidos.',
    ],
    glossary: ['overtrading', 'plan-de-trading', 'fomo'],
    questions: [
      { id: 'q-ppa-1', type: 'tf', prompt: 'Un día en que no se cumple tu plan y no operas es un día perdido.', answer: false, explanation: 'Seguir el plan, aunque implique no operar, es exactamente el trabajo.', difficulty: 1 },
      { id: 'q-ppa-2', type: 'mc', prompt: '¿Qué ayuda más a ser paciente al empezar?', options: ['Mirar diez mercados a la vez', 'Elegir uno o dos mercados y conocerlos bien', 'Operar más para practicar', 'Bajar el stop'], answer: 1, explanation: 'Menos mercados = menos tentaciones y más conocimiento.', difficulty: 1 },
      { id: 'q-ppa-3', type: 'open', prompt: '¿Qué vas a hacer la próxima vez que te aburras delante del gráfico?', model: 'Cerrar la plataforma o cambiar a estudiar (una lección, el diario, las tarjetas). No buscar operaciones fuera del plan.', explanation: 'Tener preparada una alternativa evita decidir en caliente.', difficulty: 1 },
    ],
    sources: [DOUGLAS, STEENBARGER],
  },

  // ---------- Tema 8 · Divisas, materias primas y cripto ----------
  {
    id: 'mer-forex',
    module: 'mercados',
    title: 'Divisas (Forex): comprar una moneda con otra',
    minutes: 12,
    objective: 'Leer un par de divisas, saber qué significa comprarlo o venderlo y cuándo está abierto este mercado.',
    simple: [
      'En el mercado de divisas siempre se opera con parejas: EUR/USD, GBP/USD, USD/JPY… La primera moneda es la que compras o vendes; la segunda es con la que pagas.',
      'Si EUR/USD está a 1,0850, significa que 1 euro cuesta 1,0850 dólares. Comprar EUR/USD es apostar a que el euro se fortalece frente al dólar; venderlo, a que se debilita.',
      'Es el mercado más grande del mundo y está abierto casi siempre: desde el domingo por la noche hasta el viernes por la noche (hora española), 24 horas al día entre semana.',
      'Los movimientos diarios suelen ser pequeños en porcentaje, por eso los brókers ofrecen mucho apalancamiento. Ahí está el peligro: con apalancamiento, un movimiento pequeño puede ser una pérdida grande.',
    ],
    technical: [
      'Los pares "principales" incluyen el dólar y otra divisa muy negociada (EUR, JPY, GBP, CHF, CAD, AUD, NZD). Suelen tener los spreads más bajos.',
      'Los tipos de interés de cada país influyen mucho: si un banco central sube tipos, su moneda tiende a atraer dinero (aunque no siempre ocurre).',
      'En CFD, el apalancamiento máximo para minoristas en la UE es 30:1 en pares principales y 20:1 en los demás.',
    ],
    example: {
      title: 'Compra de EUR/USD',
      body: [
        'Compras 1.000 € con dólares a 1,0850 (pagas 1.085 $). Más tarde vendes esos 1.000 € a 1,0900 (recibes 1.090 $).',
        'Ganas 5 $, que son unos 4,59 € al cambio final (5 ÷ 1,0900). Si el par hubiera bajado a 1,0800, habrías perdido 5 $.',
      ],
    },
    exercise: 'fx-pair',
    mistakes: [
      'Confundir qué moneda estás comprando en el par.',
      'Usar el apalancamiento máximo porque "el euro se mueve poco".',
      'Olvidar que el resultado sale en la segunda moneda del par.',
    ],
    summary: [
      'Se opera en parejas: compras la primera, pagas con la segunda.',
      'Abierto 24 horas entre semana.',
      'Movimientos pequeños + mucho apalancamiento = riesgo alto.',
    ],
    glossary: ['pip', 'apalancamiento', 'spread', 'lote'],
    questions: [
      { id: 'q-mfx-1', type: 'mc', prompt: 'EUR/USD = 1,1000. ¿Qué significa?', options: ['1 dólar cuesta 1,10 euros', '1 euro cuesta 1,10 dólares', 'El euro ha subido un 10 %', 'Nada'], answer: 1, explanation: 'El par dice cuántas unidades de la segunda moneda cuesta una unidad de la primera.', difficulty: 1 },
      { id: 'q-mfx-2', type: 'tf', prompt: 'Si vendes EUR/USD, ganas si el euro se debilita frente al dólar.', answer: true, explanation: 'Vender el par es ir corto en euros y largo en dólares.', difficulty: 1 },
      { id: 'q-mfx-3', type: 'num', prompt: 'Compras 2.000 € a 1,0800 y los vendes a 1,0850. ¿Cuántos dólares ganas?', answer: 10, tolerance: 0.01, unit: '$', explanation: '2.000 × (1,0850 − 1,0800) = 2.000 × 0,005 = 10 $.', difficulty: 2 },
    ],
    sources: [ESMA_CFD, CNMV],
  },
  {
    id: 'mer-materias',
    module: 'mercados',
    title: 'Materias primas: oro, petróleo y compañía',
    minutes: 11,
    objective: 'Conocer qué mueve el precio de las materias primas y por qué pueden ser muy volátiles.',
    simple: [
      'Las materias primas son productos básicos: energía (petróleo, gas), metales (oro, plata, cobre) y alimentos (trigo, café…).',
      'Su precio depende sobre todo de la oferta y la demanda físicas: una helada que arruina la cosecha de café sube su precio; si los países productores sacan más petróleo, tiende a bajar.',
      'El oro es especial: mucha gente lo compra como refugio cuando hay miedo o inflación, así que a veces sube cuando todo lo demás baja (no siempre).',
      'Casi todas se cotizan en dólares, así que el valor del dólar también influye.',
    ],
    technical: [
      'La forma habitual de operarlas es con futuros (contratos con fecha de vencimiento) o productos que los siguen (ETFs, CFD). Al cambiar de un contrato al siguiente ("roll") puede haber costes que hacen que el producto no siga exactamente al precio que ves en las noticias.',
      'Los informes de inventarios (por ejemplo, de petróleo en EE. UU.) y las decisiones de la OPEP+ suelen provocar movimientos bruscos.',
      'En CFD, el apalancamiento máximo para minoristas en la UE es 20:1 en el oro y 10:1 en el resto de materias primas.',
    ],
    example: {
      title: 'Un anuncio inesperado',
      body: [
        'Un grupo de países productores anuncia por sorpresa que va a producir menos petróleo. Hay menos oferta para la misma demanda.',
        'El precio del petróleo sube con fuerza en minutos. Quien estaba vendido (apostando a la baja) y sin stop puede sufrir una pérdida muy grande.',
      ],
    },
    exercise: 'classify-commodities',
    mistakes: [
      'Pensar que el oro siempre sube cuando hay problemas.',
      'Operar petróleo sin saber cuándo salen sus datos semanales.',
      'Ignorar que un ETF de materias primas puede no seguir el precio "de la tele".',
    ],
    summary: [
      'Materias primas = energía, metales y alimentos.',
      'Se mueven por oferta y demanda física, el dólar y el miedo.',
      'Pueden ser muy volátiles: tamaño pequeño y stop siempre.',
    ],
    glossary: ['oferta-y-demanda', 'volatilidad', 'derivado'],
    questions: [
      { id: 'q-mmp-1', type: 'mc', prompt: 'Una sequía destruye parte de la cosecha de trigo. ¿Qué es lo más probable?', options: ['El precio del trigo baja', 'El precio del trigo sube', 'No cambia', 'Sube el petróleo'], answer: 1, explanation: 'Menos oferta con la misma demanda tiende a subir el precio.', difficulty: 1 },
      { id: 'q-mmp-2', type: 'tf', prompt: 'El oro sube siempre que hay una crisis.', answer: false, explanation: 'Muchas veces actúa como refugio, pero no siempre. No hay reglas fijas en los mercados.', difficulty: 1 },
      { id: 'q-mmp-3', type: 'mc', prompt: '¿En qué moneda se cotizan casi todas las materias primas?', options: ['Euro', 'Dólar', 'Yen', 'Libra'], answer: 1, explanation: 'Por eso el valor del dólar también afecta a su precio.', difficulty: 1 },
    ],
    sources: [ESMA_CFD, CNMV],
  },
  {
    id: 'mer-cripto',
    module: 'mercados',
    title: 'Criptomonedas: mucho movimiento, mucho riesgo',
    minutes: 12,
    objective: 'Conocer cómo funciona el mercado de criptomonedas, sus riesgos particulares y cómo protegerse de fraudes.',
    simple: [
      'Las criptomonedas (bitcoin, ether…) son activos digitales que se compran y venden en plataformas llamadas exchanges. Su mercado no cierra nunca: 24 horas, 7 días a la semana.',
      'Se mueven mucho más que una acción o una divisa. No es raro que suban o bajen un 10 % en un día. Por eso, con el mismo riesgo en euros, la posición tiene que ser mucho más pequeña.',
      'Además del riesgo de precio hay otros: que la plataforma quiebre o sufra un robo, perder las claves de tu monedero o caer en una estafa. Las estafas con criptomonedas son de las más comunes.',
      'En la Unión Europea, las empresas que ofrecen criptoactivos necesitan autorización según el reglamento MiCA. Comprueba siempre que la plataforma está autorizada.',
    ],
    technical: [
      'MiCA (Reglamento UE 2023/1114) regula a los proveedores de servicios de criptoactivos, pero no convierte las criptomonedas en una inversión segura ni garantiza su valor.',
      'En España, el Banco de España y la CNMV han advertido de forma reiterada sobre su volatilidad, complejidad y riesgo de fraude.',
      'En CFD sobre criptomonedas, el apalancamiento máximo para minoristas en la UE es 2:1, y en España la CNMV restringe su publicidad desde 2023.',
    ],
    example: {
      title: 'El mismo riesgo, distinto tamaño',
      body: [
        'Aitor arriesga 100 € por operación. En una acción tranquila, con el stop a un 2 % de distancia, puede poner unos 5.000 €.',
        'En una criptomoneda que se mueve mucho necesita el stop a un 8 %: con el mismo riesgo de 100 € solo puede poner unos 1.250 €. Si pusiera 5.000 € con ese stop, arriesgaría 400 €.',
      ],
    },
    exercise: 'classify-crypto-safety',
    mistakes: [
      'Entrar por lo que se dice en redes o grupos de mensajería.',
      'Dejar todo el dinero en una plataforma sin comprobar si está autorizada.',
      'Usar el mismo tamaño que en activos mucho más tranquilos.',
    ],
    summary: [
      'Mercado abierto 24/7 y muy volátil.',
      'Riesgos extra: plataforma, claves y estafas.',
      'Plataformas autorizadas (MiCA) y posiciones pequeñas.',
    ],
    glossary: ['volatilidad', 'tamano-de-posicion', 'chiringuito'],
    questions: [
      { id: 'q-mcr-1', type: 'tf', prompt: 'El mercado de criptomonedas cierra los fines de semana.', answer: false, explanation: 'Funciona 24 horas, 7 días a la semana.', difficulty: 1 },
      { id: 'q-mcr-2', type: 'mc', prompt: 'Con el mismo riesgo en euros, en un activo mucho más volátil tu posición debe ser…', options: ['Más grande', 'Más pequeña', 'Igual', 'No importa'], answer: 1, explanation: 'El stop tiene que estar más lejos, así que el tamaño debe ser menor para arriesgar lo mismo.', difficulty: 2 },
      { id: 'q-mcr-3', type: 'mc', prompt: 'Alguien en un grupo de Telegram te promete duplicar tu dinero en cripto en una semana. ¿Qué haces?', options: ['Pruebo con poco', 'Le paso mis claves para que opere', 'No hago caso: es una señal clara de estafa', 'Se lo digo a mis amigos'], answer: 2, explanation: 'Las promesas de rentabilidad rápida y garantizada son la marca típica del fraude.', difficulty: 1 },
    ],
    sources: [MICA, BDE_CRIPTO, ESMA_CFD, CNMV_CFD],
  },
  {
    id: 'psi-incertidumbre',
    module: 'psicologia',
    title: 'Convivir con la incertidumbre',
    minutes: 9,
    objective: 'Aceptar que nadie sabe lo que va a hacer el precio y aprender a separar hechos de opiniones.',
    simple: [
      'Después de ver tantos mercados es fácil pensar que, con suficiente información, se puede saber qué va a pasar. No es así: nadie lo sabe. Ni los expertos de la tele ni los gurús de redes.',
      'Un trader no intenta adivinar. Piensa en escenarios: "si pasa esto, hago esto; si pasa lo otro, hago lo otro". Y siempre tiene claro dónde se equivoca (su stop).',
      'Una herramienta muy útil es separar hechos de opiniones. "El banco central ha subido los tipos" es un hecho. "El dólar va a subir mucho" es una opinión, por muy seguro que suene.',
      'Aceptar la incertidumbre quita presión: no tienes que acertar siempre, solo seguir tu plan.',
    ],
    technical: [
      'Los resultados de una operación individual tienen un componente aleatorio grande; las predicciones confiadas suelen tener peor calibración de lo que parece (exceso de confianza).',
      'Pensar en probabilidades y escenarios en lugar de certezas es la base de la gestión del riesgo.',
    ],
    example: {
      title: 'Dos formas de leer una noticia',
      body: [
        'Titular: "Los expertos aseguran que el oro se disparará este mes".',
        'Lectura de trader: es una opinión. ¿Qué hecho hay detrás? ¿Qué haría si sube, si baja o si no se mueve? ¿Cuánto arriesgo si me equivoco?',
      ],
    },
    exercise: 'classify-fact-opinion',
    mistakes: [
      'Buscar certezas en noticias o gurús.',
      'Operar sin saber dónde te equivocas.',
      'Pasarlo mal por no "acertar" algo que nadie puede saber.',
    ],
    summary: [
      'Nadie sabe lo que va a pasar.',
      'Piensa en escenarios y ten claro tu stop.',
      'Separa hechos de opiniones.',
    ],
    glossary: ['sesgo-de-confirmacion', 'esperanza-matematica', 'stop-loss'],
    questions: [
      { id: 'q-pin-1', type: 'mc', prompt: '¿Cuál de estas frases es un HECHO?', options: ['El euro va a subir', 'El BCE ha bajado los tipos 0,25 puntos', 'Esta acción está barata', 'Es buen momento para comprar'], answer: 1, explanation: 'Es algo comprobable que ya ha pasado. Las demás son opiniones.', difficulty: 1 },
      { id: 'q-pin-2', type: 'tf', prompt: 'Un buen trader sabe qué va a hacer el precio la mayoría de las veces.', answer: false, explanation: 'Gestiona la incertidumbre con escenarios y riesgo controlado; no la elimina.', difficulty: 1 },
      { id: 'q-pin-3', type: 'open', prompt: 'Escribe dos escenarios para una operación imaginaria: qué harías si sube y qué si baja.', model: 'Si sube hasta mi objetivo, cierro y recojo la ganancia. Si baja hasta mi stop, salgo con la pérdida prevista (−1 R) y lo apunto en el diario sin cambiar mis reglas.', explanation: 'Decidirlo antes evita improvisar.', difficulty: 2 },
    ],
    sources: [TALEB, DOUGLAS],
  },

  // ---------- Tema 9 · Cuándo y con qué operar ----------
  {
    id: 'mer-horarios',
    module: 'mercados',
    title: 'Horarios: cuándo abre cada mercado',
    minutes: 10,
    objective: 'Saber en qué horas (hora española) está abierto cada mercado y por qué importa.',
    simple: [
      'Cada bolsa tiene su horario. La bolsa española (mercado continuo) negocia de 9:00 a 17:30, con una subasta de apertura antes y otra de cierre justo después.',
      'La bolsa de Nueva York abre de 15:30 a 22:00 hora española la mayor parte del año. Unas semanas en primavera y otoño, por el cambio de hora, abre y cierra una hora antes.',
      'Las divisas funcionan 24 horas entre semana y las criptomonedas, siempre. Pero que un mercado esté abierto no significa que haya movimiento: de madrugada suele haber poca actividad y spreads más amplios.',
      'Los momentos con más movimiento suelen ser la apertura de cada bolsa y cuando se solapan Europa y Estados Unidos (por la tarde en España). Más movimiento = más oportunidades, pero también más riesgo.',
    ],
    technical: [
      'Fuera del horario oficial, algunos brókers permiten operar acciones americanas (pre y post mercado) con menos liquidez y spreads más amplios.',
      'Los fines de semana las bolsas cierran: lo que pase el sábado se refleja el lunes, a menudo con gaps.',
      'Los horarios exactos y los festivos se consultan en la web de cada bolsa; cambian algunos días del año (Nochebuena, Nochevieja).',
    ],
    example: {
      title: 'Elegir tu horario',
      body: [
        'Aitor trabaja por la mañana y tiene libre de 18:00 a 20:00. A esa hora la bolsa española está cerrada, pero Nueva York está abierta y las divisas también.',
        'Lo sensato es elegir mercados que estén activos en su horario libre, en lugar de intentar operar a escondidas en el trabajo.',
      ],
    },
    exercise: 'session-clock',
    mistakes: [
      'Operar a las 3 de la madrugada con spreads enormes.',
      'Olvidar el cambio de hora entre Europa y Estados Unidos.',
      'Dejar posiciones abiertas el fin de semana sin tenerlo en cuenta.',
    ],
    summary: [
      'Bolsa española: 9:00–17:30. Nueva York: 15:30–22:00 (hora española, casi todo el año).',
      'Divisas 24 h entre semana; cripto siempre.',
      'Elige mercados activos en tu horario libre.',
    ],
    glossary: ['liquidez', 'spread', 'gap'],
    questions: [
      { id: 'q-mho-1', type: 'mc', prompt: '¿A qué hora (española) abre normalmente la bolsa de Nueva York?', options: ['9:00', '12:00', '15:30', '20:00'], answer: 2, explanation: 'Abre a las 9:30 en Nueva York, que son las 15:30 en España casi todo el año.', difficulty: 1 },
      { id: 'q-mho-2', type: 'tf', prompt: 'Que el mercado de divisas esté abierto de madrugada significa que hay mucho movimiento a esa hora.', answer: false, explanation: 'Abierto no es lo mismo que activo: de madrugada suele haber poca actividad.', difficulty: 1 },
      { id: 'q-mho-3', type: 'mc', prompt: '¿Cuándo suele haber más actividad en Europa y EE. UU. a la vez?', options: ['A primera hora de la mañana', 'Por la tarde, hora española', 'A medianoche', 'Los domingos'], answer: 1, explanation: 'Entre la apertura de Nueva York (15:30) y el cierre europeo (17:30) se solapan ambos mercados.', difficulty: 2 },
    ],
    sources: [BME_HOURS, CNMV],
  },
  {
    id: 'mer-correlaciones',
    module: 'mercados',
    title: 'Correlaciones: cuando todo se mueve junto',
    minutes: 10,
    objective: 'Entender que varias operaciones distintas pueden ser en realidad la misma apuesta, y cómo evitar multiplicar el riesgo sin querer.',
    simple: [
      'Dos activos están correlacionados cuando suelen moverse juntos. Por ejemplo, muchas acciones de bancos suelen subir y bajar a la vez porque les afectan las mismas noticias.',
      'El peligro: abres tres operaciones pensando que repartes el riesgo, pero las tres dependen de lo mismo. Si sale mal, pierdes las tres a la vez.',
      'En divisas pasa mucho: comprar EUR/USD y GBP/USD a la vez es, en buena parte, la misma apuesta: que el dólar se debilite.',
      'Regla sencilla: si varias operaciones dependen de lo mismo, cuenta su riesgo junto. Si tu límite es un 1 % por idea, no abras tres operaciones del 1 % sobre la misma idea.',
    ],
    technical: [
      'La correlación se mide de −1 (se mueven al revés) a +1 (se mueven igual). No es estable: cambia con el tiempo y suele aumentar en las crisis, justo cuando más daño hace.',
      'La herramienta de exposición de la sección de riesgos agrupa tus posiciones por el factor común.',
    ],
    example: {
      title: 'Tres operaciones, una sola idea',
      body: [
        'Aitor compra EUR/USD, compra GBP/USD y vende USD/CHF, arriesgando un 1 % en cada una. Parecen tres operaciones distintas.',
        'Pero en las tres gana si el dólar se debilita y pierde si se fortalece. Si sale una noticia que fortalece el dólar, puede perder cerca de un 3 % de golpe.',
      ],
    },
    exercise: 'correlation-risk',
    mistakes: [
      'Creer que más operaciones siempre reparten el riesgo.',
      'No ver la moneda o el factor común entre posiciones.',
      'Confiar en que una correlación del pasado se mantendrá siempre.',
    ],
    summary: [
      'Correlación = se mueven juntos.',
      'Varias operaciones sobre lo mismo = una sola apuesta más grande.',
      'Cuenta junto el riesgo de las ideas que se parecen.',
    ],
    glossary: ['tamano-de-posicion', 'racha'],
    questions: [
      { id: 'q-mco-1', type: 'tf', prompt: 'Comprar EUR/USD y GBP/USD a la vez reparte bien el riesgo porque son monedas distintas.', answer: false, explanation: 'En ambas apuestas a que el dólar se debilita: es en buena parte la misma idea.', difficulty: 2 },
      { id: 'q-mco-2', type: 'mc', prompt: 'Una correlación de +1 significa que dos activos…', options: ['Se mueven al revés', 'No tienen relación', 'Se mueven igual', 'Son el mismo activo'], answer: 2, explanation: '+1 = misma dirección siempre; −1 = dirección contraria; 0 = sin relación lineal.', difficulty: 1 },
      { id: 'q-mco-3', type: 'num', prompt: 'Abres 3 operaciones muy correlacionadas, arriesgando 1 % en cada una. ¿Cuánto puedes perder si todas salen mal a la vez (en %)?', answer: 3, tolerance: 0.01, unit: '%', explanation: 'Si van juntas, las pérdidas se suman: 3 × 1 % = 3 %.', difficulty: 1 },
    ],
    sources: [CNMV],
  },
  {
    id: 'mer-apalancados',
    module: 'mercados',
    title: 'CFD y futuros: productos con apalancamiento',
    minutes: 13,
    objective: 'Conocer los productos apalancados más comunes, sus límites legales en Europa y las protecciones que tiene un cliente minorista.',
    simple: [
      'Un CFD es un contrato con tu bróker por el que cobras o pagas la diferencia de precio de un activo entre que abres y cierras. No tienes el activo. Un futuro es un contrato para comprar o vender algo en una fecha, que se negocia en un mercado organizado.',
      'Los dos permiten apalancamiento: con poco dinero controlas una posición grande. Eso multiplica ganancias y pérdidas.',
      'Para proteger a los particulares, en Europa hay límites. En CFD, el apalancamiento máximo es: 30 veces en pares de divisas principales; 20 en otras divisas, oro e índices principales; 10 en otras materias primas e índices; 5 en acciones; 2 en criptomonedas.',
      'También hay protecciones: el bróker debe cerrar tus posiciones si tu dinero cae a la mitad del margen exigido, y no puedes perder más de lo que tienes en la cuenta (protección de saldo negativo). Además, el bróker tiene que avisarte del porcentaje de sus clientes que pierden dinero con CFD, que suele ser la mayoría.',
    ],
    technical: [
      'Estas medidas vienen de la intervención de ESMA de 2018 y las aplican de forma permanente los supervisores nacionales; en España, la CNMV. En 2023 la CNMV prohibió además la publicidad de CFD dirigida a minoristas y la extendió a productos apalancados sobre criptoactivos.',
      'Los futuros tienen vencimiento y tamaños de contrato fijos (a menudo grandes); existen versiones "mini" y "micro". Los CFD suelen cobrar financiación diaria por mantener la posición.',
      'Un cliente puede pedir ser tratado como "profesional" para tener más apalancamiento, perdiendo protecciones. No es recomendable para alguien que empieza.',
    ],
    example: {
      title: 'Mismo dinero, distinto producto',
      body: [
        'Con 1.000 € de garantía y apalancamiento 5:1 en un CFD de acciones, controlas 5.000 €. Si la acción cae un 10 %, pierdes 500 €: la mitad de tu dinero.',
        'Sin apalancamiento, con 1.000 € en acciones, la misma caída del 10 % son 100 €.',
      ],
    },
    exercise: 'esma-limits',
    mistakes: [
      'Usar siempre el apalancamiento máximo que permite el bróker.',
      'Pedir ser cliente profesional para tener más apalancamiento.',
      'Mantener un CFD meses sin contar el coste de financiación.',
    ],
    summary: [
      'CFD y futuros = contratos con apalancamiento.',
      'Límites UE para minoristas: 30, 20, 10, 5 y 2 a 1 según el activo.',
      'Protecciones: cierre al 50 % del margen y sin saldo negativo.',
    ],
    glossary: ['cfd', 'apalancamiento', 'margen', 'liquidacion', 'swap'],
    questions: [
      { id: 'q-map-1', type: 'mc', prompt: '¿Cuál es el apalancamiento máximo en un CFD sobre una acción para un cliente minorista en la UE?', options: ['2:1', '5:1', '20:1', '30:1'], answer: 1, explanation: 'Acciones individuales: 5:1. Cripto 2:1; divisas principales 30:1.', difficulty: 2 },
      { id: 'q-map-2', type: 'tf', prompt: 'Un cliente minorista con CFD en la UE puede acabar debiendo al bróker más dinero del que tenía en la cuenta.', answer: false, explanation: 'Existe protección de saldo negativo para minoristas.', difficulty: 2 },
      { id: 'q-map-3', type: 'num', prompt: 'Con 2.000 € y apalancamiento 10:1, ¿qué tamaño de posición controlas como máximo (en €)?', answer: 20000, tolerance: 0.5, unit: '€', explanation: '2.000 × 10 = 20.000 €.', difficulty: 1 },
    ],
    sources: [ESMA_CFD, CNMV_CFD, CNMV],
  },
  {
    id: 'psi-rutina',
    module: 'psicologia',
    title: 'Tu rutina: antes, durante y después',
    minutes: 10,
    objective: 'Montar una rutina sencilla que te proteja de decisiones impulsivas en cualquier mercado.',
    simple: [
      'Ya conoces muchos mercados, horarios y productos. La rutina es lo que hace que, operes lo que operes, lo hagas siempre igual de bien.',
      'Antes: charla diaria (cómo estás), revisar tu plan y tus límites, mirar si hay noticias importantes y decidir qué vas a mirar. Si no estás bien, hoy solo estudias.',
      'Durante: solo operas lo que cumple el plan, con la lista de comprobación antes de cada entrada. Si llegas a tu límite de pérdidas, cierras.',
      'Después: apuntas cada operación en el diario (también cómo te sentiste), y una vez a la semana repasas qué hiciste bien y qué mejorar.',
    ],
    technical: [
      'Las rutinas reducen la cantidad de decisiones que tomas bajo presión. Muchos entrenadores de traders insisten en que el rendimiento mejora más con procesos repetibles que con más análisis.',
      'Revisar el diario semanalmente permite detectar patrones (horas, emociones, mercados) que en el día a día no se ven.',
    ],
    example: {
      title: 'Una sesión de 30 minutos',
      body: [
        '18:00 charla diaria y repaso del plan (5 min). 18:05 mirar uno o dos mercados en su horario activo (20 min), solo entrando si se cumple el plan. 18:25 apuntar en el diario (5 min).',
        'Si a las 18:00 la charla dice "pausa", la sesión se convierte en 30 minutos de academia.',
      ],
    },
    exercise: 'order-routine',
    mistakes: [
      'Saltarse el antes porque "hoy hay prisa".',
      'No apuntar las operaciones malas en el diario.',
      'Cambiar la rutina cada semana.',
    ],
    summary: [
      'Antes: cómo estoy, plan y noticias.',
      'Durante: solo lo que cumple el plan, con límites.',
      'Después: diario y revisión semanal.',
    ],
    glossary: ['plan-de-trading', 'cortacircuitos'],
    questions: [
      { id: 'q-pru-1', type: 'mc', prompt: '¿Qué va ANTES de empezar a mirar gráficos?', options: ['Apuntar en el diario', 'La charla diaria y repasar el plan', 'La revisión semanal', 'Subir el tamaño'], answer: 1, explanation: 'Primero cómo estás y cuáles son tus límites; luego el mercado.', difficulty: 1 },
      { id: 'q-pru-2', type: 'tf', prompt: 'Si la charla diaria aconseja pausa, lo mejor es estudiar en lugar de operar.', answer: true, explanation: 'Así sigues avanzando sin riesgo en un mal día.', difficulty: 1 },
      { id: 'q-pru-3', type: 'open', prompt: 'Escribe tu rutina en tres frases: antes, durante y después.', model: 'Antes: charla diaria y repaso de límites. Durante: solo entradas que cumplen la lista y cierro si llego a −2 R. Después: apunto todo en el diario y el domingo repaso la semana.', explanation: 'Escribirla hace más fácil cumplirla.', difficulty: 1 },
    ],
    sources: [STEENBARGER, DOUGLAS],
  },
]
