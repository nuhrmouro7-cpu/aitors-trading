import type { Lesson } from './types'

// Nivel 4 · Economía y noticias. Sin cifras actuales que caduquen: se enseña dónde consultarlas.
const ECB = { name: 'Banco Central Europeo — Política monetaria y estrategia (objetivo de inflación del 2 % a medio plazo, revisión de 2021).', url: 'https://www.ecb.europa.eu/mopo/strategy/html/index.es.html' }
const BDE = { name: 'Banco de España — Portal de educación financiera y Informe trimestral de la economía española.', url: 'https://www.bde.es' }
const INE = { name: 'INE — Índice de Precios de Consumo (IPC), PIB y Encuesta de Población Activa.', url: 'https://www.ine.es' }
const BLS = { name: 'U.S. Bureau of Labor Statistics — Calendario de publicaciones (empleo y precios en EE. UU.).', url: 'https://www.bls.gov/schedule/' }
const CNMV = { name: 'CNMV — Portal del inversor: información financiera de las empresas cotizadas.', url: 'https://www.cnmv.es' }
const DAMODARAN = { name: 'Damodaran, A. (2012). Investment Valuation. Wiley.', note: 'Referencia sobre valoración de empresas.' }
const SHILLER = { name: 'Shiller, R. J. (2000). Exuberancia irracional. Princeton University Press.', note: 'Burbujas y sentimiento del mercado.' }
const TETLOCK = { name: 'Tetlock, P. y Gardner, D. (2015). Superpronosticadores. Katz.', note: 'Pensar en probabilidades y escenarios.' }
const BARBER = { name: 'Barber, B. y Odean, T. (2008). All That Glitters: The Effect of Attention and News on the Buying Behavior of Individual and Institutional Investors. Review of Financial Studies, 21(2).', url: 'https://doi.org/10.1093/rfs/hhm079' }

export const FUNDAMENTAL_LESSONS: Lesson[] = [
  // ---------- Tema 13 · La economía mueve los mercados ----------
  {
    id: 'fun-inflacion',
    module: 'fundamental',
    title: 'Inflación: por qué todo sube de precio',
    minutes: 10,
    objective: 'Entender qué es la inflación, cómo se mide y por qué importa tanto a los mercados.',
    simple: [
      'La inflación es la subida general de los precios. Si la inflación es del 3 %, lo que hoy cuesta 100 € dentro de un año costará unos 103 €.',
      'Con inflación, el dinero quieto pierde valor: con los mismos 100 € compras menos cosas. Por eso tener todo el dinero parado en una cuenta sin intereses también tiene un coste.',
      'En España se mide con el IPC (índice de precios de consumo), que publica el INE cada mes. En la zona euro, con el IPCA que publica Eurostat.',
      'A los mercados les importa mucho porque los bancos centrales suben o bajan los tipos de interés según cómo vaya la inflación. Un dato de inflación inesperado puede mover bolsa, bonos y divisas en segundos.',
    ],
    technical: [
      'El BCE tiene como objetivo una inflación del 2 % a medio plazo, de forma simétrica (le preocupa tanto quedarse por debajo como por encima).',
      'La "inflación subyacente" quita energía y alimentos frescos, que se mueven mucho, para ver la tendencia de fondo.',
    ],
    example: {
      title: 'Los 10.000 € del cajón',
      body: [
        'Si guardas 10.000 € en un cajón 10 años con una inflación media del 3 %, seguirás teniendo 10.000 €, pero comprarán lo mismo que unos 7.400 € de hoy.',
        'No has perdido billetes, has perdido poder de compra. Prueba otros números en el ejercicio.',
      ],
    },
    exercise: 'inflation-calc',
    mistakes: [
      'Pensar que el dinero quieto "no pierde".',
      'Confundir inflación alta con "la bolsa va a subir".',
      'Mirar solo el dato general sin ver la subyacente.',
    ],
    summary: [
      'Inflación = subida general de precios.',
      'El dinero quieto pierde poder de compra.',
      'Los datos de inflación mueven los mercados por su efecto en los tipos.',
    ],
    glossary: ['inflacion', 'banco-central'],
    questions: [
      { id: 'q-fin-1', type: 'tf', prompt: 'Con una inflación del 4 %, lo que cuesta 100 € hoy costará unos 104 € dentro de un año.', answer: true, explanation: 'Es justo lo que significa una inflación del 4 % anual.', difficulty: 1 },
      { id: 'q-fin-2', type: 'mc', prompt: '¿Qué objetivo de inflación tiene el BCE?', options: ['0 %', '2 % a medio plazo', '5 %', 'No tiene objetivo'], answer: 1, explanation: 'El 2 % a medio plazo, de forma simétrica.', difficulty: 1 },
      { id: 'q-fin-3', type: 'mc', prompt: '¿Quién publica el IPC en España?', options: ['La CNMV', 'El INE', 'El bróker', 'La bolsa'], answer: 1, explanation: 'El Instituto Nacional de Estadística, cada mes.', difficulty: 1 },
    ],
    sources: [ECB, INE],
  },
  {
    id: 'fun-tipos',
    module: 'fundamental',
    title: 'Tipos de interés y bancos centrales',
    minutes: 12,
    objective: 'Saber qué hace un banco central, qué son los tipos de interés y cómo suelen reaccionar los mercados cuando cambian.',
    simple: [
      'Un banco central (el BCE en la zona euro, la Reserva Federal en EE. UU.) decide el "precio del dinero": los tipos de interés oficiales.',
      'Si la inflación está alta, suele subir los tipos: pedir prestado sale más caro, la gente gasta menos y los precios se frenan. Si la economía va floja, suele bajarlos para animarla.',
      'Los tipos afectan a todo: hipotecas, préstamos de empresas, lo que pagan los bonos y la cuenta de ahorro, y también al valor de la moneda.',
      'Lo que más mueve los mercados no es la decisión en sí, sino la sorpresa: si todo el mundo esperaba una subida y llega, el efecto puede ser pequeño. Si nadie la esperaba, el movimiento puede ser grande.',
    ],
    technical: [
      'El BCE decide su política en reuniones que se celebran aproximadamente cada seis semanas y publica el calendario con antelación.',
      'Relaciones habituales, no leyes: tipos más altos suelen fortalecer la moneda, bajar el precio de los bonos ya emitidos y pesar sobre la bolsa, pero hay muchas excepciones.',
    ],
    example: {
      title: 'Una subida de tipos',
      body: [
        'El BCE sube los tipos más de lo esperado. Ese día, el euro se fortalece frente al dólar y la bolsa española cae algo, sobre todo las empresas muy endeudadas.',
        'Los bancos, en cambio, pueden subir: con tipos más altos suelen ganar más con sus préstamos. Una misma noticia afecta distinto a cada activo.',
      ],
    },
    exercise: 'classify-rates',
    mistakes: [
      'Creer que "suben tipos = la bolsa cae" siempre.',
      'Operar justo en el momento del anuncio sin plan.',
      'Olvidar que lo que importa es la sorpresa frente a lo esperado.',
    ],
    summary: [
      'El banco central fija el precio del dinero.',
      'Inflación alta → suelen subir tipos; economía floja → suelen bajarlos.',
      'Lo que mueve el mercado es la sorpresa.',
    ],
    glossary: ['tipos-de-interes', 'banco-central', 'inflacion', 'bono'],
    questions: [
      { id: 'q-fti-1', type: 'mc', prompt: 'Con la inflación muy alta, ¿qué suele hacer el banco central?', options: ['Bajar los tipos', 'Subir los tipos', 'Cerrar la bolsa', 'Nada'], answer: 1, explanation: 'Subir tipos encarece el crédito y frena los precios.', difficulty: 1 },
      { id: 'q-fti-2', type: 'tf', prompt: 'Lo que más mueve al mercado es que la decisión del banco central sea distinta de la esperada.', answer: true, explanation: 'Lo esperado ya suele estar en el precio; la sorpresa no.', difficulty: 2 },
      { id: 'q-fti-3', type: 'mc', prompt: 'Si suben los tipos, los bonos que ya existían suelen…', options: ['Subir de precio', 'Bajar de precio', 'No cambiar', 'Desaparecer'], answer: 1, explanation: 'Los nuevos pagan más, así que los antiguos valen menos.', difficulty: 2 },
    ],
    sources: [ECB, BDE],
  },
  {
    id: 'fun-ciclo',
    module: 'fundamental',
    title: 'El ciclo económico: PIB, empleo y fases',
    minutes: 11,
    objective: 'Conocer los datos básicos de la economía (PIB y empleo) y las fases del ciclo económico.',
    simple: [
      'El PIB es el valor de todo lo que produce un país en un periodo. Si crece, la economía va bien; si cae dos trimestres seguidos, se suele hablar de recesión.',
      'El empleo es otro termómetro: cuánta gente trabaja y cuánto paro hay. En EE. UU., el dato de empleo mensual es de los que más mueven los mercados del mundo.',
      'La economía va por fases: expansión (crece, se contrata), pico (va a tope y suele subir la inflación), recesión (se frena, sube el paro) y recuperación.',
      'La bolsa suele adelantarse a la economía: a menudo empieza a caer antes de la recesión y a subir antes de que los datos mejoren. Por eso "la economía va mal" no siempre significa "la bolsa va a caer".',
    ],
    technical: [
      'El PIB se publica por trimestres y se revisa después; la primera estimación puede cambiar bastante.',
      'El informe de empleo de EE. UU. (nóminas no agrícolas) se publica normalmente el primer viernes de cada mes a las 8:30 de Nueva York (14:30 en España la mayor parte del año).',
    ],
    example: {
      title: 'Malas noticias, bolsa arriba',
      body: [
        'En plena recesión se publica que el paro ha subido. Sin embargo, la bolsa sube ese día.',
        '¿Por qué? Porque los inversores ya esperaban un dato peor, o porque piensan que el banco central bajará tipos para ayudar. El mercado mira hacia delante.',
      ],
    },
    exercise: 'classify-cycle',
    mistakes: [
      'Creer que la bolsa sigue a la economía del día a día.',
      'Fiarse de la primera estimación del PIB como dato definitivo.',
      'Operar el dato de empleo sin saber a qué hora sale.',
    ],
    summary: [
      'PIB y empleo son los termómetros de la economía.',
      'Fases: expansión, pico, recesión, recuperación.',
      'La bolsa suele adelantarse a la economía.',
    ],
    glossary: ['pib', 'recesion', 'tipos-de-interes'],
    questions: [
      { id: 'q-fci-1', type: 'mc', prompt: '¿Qué mide el PIB?', options: ['El precio de la gasolina', 'El valor de lo que produce un país', 'Las comisiones de los brókers', 'El número de empresas en bolsa'], answer: 1, explanation: 'Es la producción total de la economía en un periodo.', difficulty: 1 },
      { id: 'q-fci-2', type: 'tf', prompt: 'La bolsa siempre sube cuando la economía va bien y baja cuando va mal, el mismo día.', answer: false, explanation: 'La bolsa mira hacia delante y suele adelantarse.', difficulty: 2 },
      { id: 'q-fci-3', type: 'mc', prompt: 'Normalmente, ¿a qué hora de España se publica el dato de empleo de EE. UU.?', options: ['9:00', '14:30', '22:00', 'A medianoche'], answer: 1, explanation: '8:30 de Nueva York son las 14:30 en España la mayor parte del año.', difficulty: 2 },
    ],
    sources: [INE, BLS, BDE],
  },
  {
    id: 'psi-noticias',
    module: 'psicologia',
    title: 'Titulares: información o ruido',
    minutes: 9,
    objective: 'Aprender a no operar por impulso con cada titular y quedarte con lo que de verdad afecta a tu plan.',
    simple: [
      'Ahora que sabes que la economía mueve los mercados, puedes caer en la trampa contraria: leer noticias todo el día y querer operar cada una.',
      'La mayoría de titulares son ruido: opiniones, predicciones y frases llamativas para que hagas clic. Pocos son datos que cambien algo.',
      'Cuando una noticia sale en todas partes, el precio ya suele haberse movido. Llegar tarde a la noticia es llegar tarde al precio.',
      'Regla sencilla: antes de la sesión, mira el calendario de datos importantes. Durante la sesión, sigue tu plan. Las noticias que no están en tu plan, se leen después.',
    ],
    technical: [
      'Los inversores particulares tienden a comprar las acciones que salen en las noticias, y eso se asocia a peores resultados (Barber y Odean, 2008).',
      'Separar hecho (dato publicado) de opinión (lo que alguien cree que pasará) es la base para filtrar.',
    ],
    example: {
      title: 'Un martes cualquiera',
      body: [
        'A las 11:00 un titular dice "¡El oro se dispara!". Aitor ve que ya ha subido un 2 %. Siente que se lo está perdiendo.',
        'Se acuerda de su plan: no opera noticias, y el oro no cumple su regla. Lo apunta en el cuaderno para revisarlo por la tarde. Sin prisas, sin FOMO.',
      ],
    },
    exercise: 'classify-news',
    mistakes: [
      'Tener las noticias abiertas mientras operas.',
      'Comprar lo que sale en portada.',
      'Confundir una opinión con un dato.',
    ],
    summary: [
      'La mayoría de titulares son ruido.',
      'Cuando todos lo saben, el precio ya se ha movido.',
      'Calendario antes de la sesión; noticias fuera del plan, después.',
    ],
    glossary: ['fomo', 'sesgo-de-confirmacion', 'plan-de-trading'],
    questions: [
      { id: 'q-pno-1', type: 'tf', prompt: 'Si una noticia sale en todas las portadas, normalmente aún estás a tiempo de aprovecharla.', answer: false, explanation: 'Cuando todos lo saben, el precio suele haberse movido ya.', difficulty: 1 },
      { id: 'q-pno-2', type: 'mc', prompt: '¿Cuál es un dato y no una opinión?', options: ['"La bolsa va a explotar"', '"El IPC de noviembre ha sido del 2,4 %"', '"Este valor está barato"', '"Viene una crisis seguro"'], answer: 1, explanation: 'Un dato publicado y comprobable.', difficulty: 1 },
      { id: 'q-pno-3', type: 'open', prompt: '¿Qué harás con las noticias durante tu sesión de estudio o práctica?', model: 'Mirar el calendario antes de empezar y no abrir noticias durante la sesión; lo que me llame la atención, lo apunto y lo leo después.', explanation: 'Una norma clara evita reaccionar a cada titular.', difficulty: 1 },
    ],
    sources: [BARBER, TETLOCK],
  },

  // ---------- Tema 14 · Empresas y noticias ----------
  {
    id: 'fun-resultados',
    module: 'fundamental',
    title: 'Resultados de empresas y el PER',
    minutes: 12,
    objective: 'Entender qué son los resultados trimestrales y usar el PER para saber cuántos años de beneficios estás pagando.',
    simple: [
      'Las empresas cotizadas publican sus resultados cada trimestre o semestre: cuánto venden, cuánto ganan y qué esperan para el futuro. En España se pueden consultar en la web de la CNMV.',
      'El día de resultados la acción puede moverse mucho, sobre todo si los números son muy distintos de lo esperado.',
      'Una medida sencilla para saber si una acción es cara o barata es el PER: el precio de la acción dividido entre el beneficio por acción. Te dice cuántos años de beneficios actuales estás pagando.',
      'Un PER de 10 significa que pagas 10 años de beneficios; uno de 40, cuarenta. Un PER alto no es malo por sí solo: puede ser que se espere que la empresa crezca mucho. Pero si ese crecimiento no llega, la caída puede ser fuerte.',
    ],
    technical: [
      'PER = precio ÷ BPA (beneficio por acción). Solo tiene sentido comparar empresas parecidas (mismo sector) y con beneficios positivos.',
      'Hay muchas más medidas (deuda, flujo de caja, márgenes, valoración por descuento de flujos). El PER es un punto de partida, no una respuesta.',
    ],
    example: {
      title: 'Dos empresas',
      body: [
        'Empresa A: acción a 20 €, gana 2 € por acción. PER = 10. Empresa B: acción a 60 €, gana 2 € por acción. PER = 30.',
        'Ganan lo mismo por acción, pero por B pagas el triple. Tiene sentido solo si B va a crecer mucho más que A.',
      ],
    },
    exercise: 'per-calc',
    mistakes: [
      'Comprar solo porque el PER es bajo (a veces es barata por algo).',
      'Comparar el PER de un banco con el de una tecnológica.',
      'Olvidar que el beneficio del año que viene puede ser muy distinto al de este.',
    ],
    summary: [
      'Los resultados mueven mucho la acción, sobre todo si sorprenden.',
      'PER = precio ÷ beneficio por acción.',
      'Compara siempre con empresas parecidas.',
    ],
    glossary: ['per', 'capitalizacion'],
    questions: [
      { id: 'q-fre-1', type: 'num', prompt: 'Acción a 45 €, beneficio por acción de 3 €. ¿Cuál es el PER?', answer: 15, tolerance: 0.01, explanation: '45 ÷ 3 = 15.', difficulty: 1 },
      { id: 'q-fre-2', type: 'tf', prompt: 'Un PER bajo garantiza que la acción es una buena compra.', answer: false, explanation: 'Puede ser barata porque sus beneficios van a caer.', difficulty: 1 },
      { id: 'q-fre-3', type: 'mc', prompt: '¿Con qué empresas tiene más sentido comparar el PER?', options: ['Con cualquiera', 'Con empresas del mismo sector', 'Con criptomonedas', 'Con el oro'], answer: 1, explanation: 'Cada sector tiene sus PER habituales.', difficulty: 1 },
    ],
    sources: [CNMV, DAMODARAN],
  },
  {
    id: 'fun-calendario',
    module: 'fundamental',
    title: 'El calendario económico: los días de noticias',
    minutes: 11,
    objective: 'Usar el calendario económico para saber qué días hay datos importantes y cómo protegerte.',
    simple: [
      'El calendario económico es una lista con la fecha y la hora de los datos importantes: inflación, empleo, decisiones de los bancos centrales, resultados de empresas…',
      'En esos momentos el precio puede dar saltos bruscos en segundos, los spreads se abren y las órdenes se pueden ejecutar peor de lo esperado.',
      'Para alguien que empieza, lo más prudente suele ser no abrir operaciones justo antes de un dato fuerte y, si ya tienes una, decidir antes qué harás (reducir, cerrar o mantener con el stop puesto).',
      'Mirar el calendario cada día antes de la sesión es parte de tu rutina, como la charla diaria.',
    ],
    technical: [
      'Los calendarios clasifican los eventos por impacto (bajo, medio, alto). Los de alto impacto suelen ser bancos centrales, inflación y empleo de EE. UU. y la zona euro.',
      'Durante la publicación puede haber deslizamiento: un stop puede ejecutarse bastante más lejos de su precio.',
    ],
    example: {
      title: 'Viernes de empleo',
      body: [
        'Es el primer viernes del mes. A las 14:30 se publica el empleo de EE. UU. Aitor tiene una operación abierta en EUR/USD.',
        'Su plan dice: en datos de alto impacto, no entrar en la media hora previa y, si hay una operación abierta, reducirla a la mitad o dejarla con el stop. Lo hace a las 14:00 y no tiene que decidir con nervios.',
      ],
    },
    exercise: 'classify-calendar',
    mistakes: [
      'No mirar el calendario y llevarse un susto.',
      'Entrar justo en el segundo del dato "para pillar el movimiento".',
      'Pensar que el stop siempre se ejecuta exactamente a su precio.',
    ],
    summary: [
      'El calendario dice cuándo hay datos importantes.',
      'En esos momentos hay saltos, spreads amplios y deslizamiento.',
      'Decide antes qué harás; no improvises en el dato.',
    ],
    glossary: ['deslizamiento', 'spread', 'gap'],
    questions: [
      { id: 'q-fca-1', type: 'tf', prompt: 'Durante un dato importante, un stop puede ejecutarse más lejos de su precio.', answer: true, explanation: 'Por los saltos de precio y la falta de liquidez momentánea (deslizamiento).', difficulty: 1 },
      { id: 'q-fca-2', type: 'mc', prompt: '¿Cuándo es mejor decidir qué hacer con una operación ante un dato fuerte?', options: ['Justo cuando sale el dato', 'Antes, con calma, según el plan', 'Después, a ver qué pasa', 'Nunca'], answer: 1, explanation: 'Decidir con calma evita reacciones impulsivas.', difficulty: 1 },
      { id: 'q-fca-3', type: 'mc', prompt: '¿Cuál suele ser un evento de alto impacto?', options: ['Una decisión de tipos del BCE', 'El cumpleaños de un directivo', 'Un festivo local', 'Un cambio de logotipo'], answer: 0, explanation: 'Bancos centrales, inflación y empleo son los grandes.', difficulty: 1 },
    ],
    sources: [ECB, BLS],
  },
  {
    id: 'fun-sentimiento',
    module: 'fundamental',
    title: 'Sentimiento del mercado: miedo y euforia',
    minutes: 10,
    objective: 'Reconocer las fases de miedo y euforia del mercado y por qué suelen llevar a decisiones malas.',
    simple: [
      'Los mercados los mueven personas, y las personas se contagian. Cuando todo sube, aparece la euforia: "esto no para", todo el mundo habla de lo mismo, hasta gente que nunca había invertido.',
      'Cuando todo cae, aparece el miedo: "esto se hunde", la gente vende para no perder más, aunque sea en el peor momento.',
      'Las burbujas son euforias extremas: los precios suben muy por encima de lo que vale el activo, alimentados por la idea de que siempre habrá alguien que pague más. Cuando se acaban los compradores, la caída es muy rápida.',
      'No hace falta adivinar cuándo termina una burbuja (nadie lo sabe). Basta con no dejarte arrastrar: tu plan y tu riesgo no cambian porque todo el mundo esté eufórico o asustado.',
    ],
    technical: [
      'Hay indicadores de sentimiento (encuestas, índices de volatilidad como el VIX, posicionamiento) pero ninguno señala con precisión el momento de giro.',
      'Ejemplos históricos de burbujas: la de las puntocom (2000), la inmobiliaria (2007) o varios ciclos de criptomonedas.',
    ],
    example: {
      title: 'La conversación del bar',
      body: [
        'Cuando en el bar, en la familia y en redes todo el mundo habla de lo mucho que gana con algo, la euforia está alta. No significa que vaya a caer mañana, pero sí que el riesgo de entrar tarde es grande.',
        'Aitor no entra por contagio: si quiere operarlo, lo hace con su regla, su stop y su 1 %.',
      ],
    },
    exercise: 'classify-sentiment',
    mistakes: [
      'Comprar porque "todo el mundo está ganando".',
      'Vender todo en pleno pánico sin plan.',
      'Intentar adivinar el día exacto en que estalla una burbuja.',
    ],
    summary: [
      'El mercado oscila entre miedo y euforia.',
      'Las burbujas suben por contagio y caen muy rápido.',
      'Tu plan no cambia con el estado de ánimo del mercado.',
    ],
    glossary: ['burbuja', 'fomo', 'volatilidad'],
    questions: [
      { id: 'q-fse-1', type: 'tf', prompt: 'Cuando todo el mundo habla de lo mucho que gana con algo, es un momento sin riesgo para entrar.', answer: false, explanation: 'Es señal de euforia: el riesgo de entrar tarde es alto.', difficulty: 1 },
      { id: 'q-fse-2', type: 'mc', prompt: '¿Qué es una burbuja?', options: ['Una comisión', 'Precios muy por encima de su valor, alimentados por el contagio', 'Un tipo de orden', 'Un indicador técnico'], answer: 1, explanation: 'Euforia extrema que suele acabar en caídas muy rápidas.', difficulty: 1 },
      { id: 'q-fse-3', type: 'tf', prompt: 'Hay indicadores que dicen con exactitud el día en que termina una burbuja.', answer: false, explanation: 'Ninguno lo hace con precisión.', difficulty: 2 },
    ],
    sources: [SHILLER],
  },
  {
    id: 'psi-escenarios',
    module: 'psicologia',
    title: 'Pensar en escenarios, no en predicciones',
    minutes: 10,
    objective: 'Cambiar el "¿qué va a pasar?" por "¿qué haré si pasa esto o lo otro?".',
    simple: [
      'Con tanta información (gráficos, economía, noticias) es tentador querer acertar qué va a pasar. Nadie puede saberlo con seguridad, ni los expertos de la tele.',
      'Los buenos traders no predicen: se preparan. Piensan en dos o tres escenarios posibles y deciden de antemano qué harán en cada uno.',
      'Por ejemplo: "Si el precio rompe 100 con fuerza, compro con stop en 97. Si vuelve a 95, espero. Si se queda de lado, no hago nada".',
      'Así, pase lo que pase, ya tienes la respuesta preparada y no decides con nervios. Y equivocarte en una previsión deja de doler, porque no dependías de ella.',
    ],
    technical: [
      'Los estudios sobre predicción (Tetlock) muestran que quienes piensan en probabilidades y actualizan sus ideas con datos nuevos aciertan más que quienes defienden una sola historia.',
      'Asignar una probabilidad aproximada a cada escenario ayuda a no enamorarse de uno.',
    ],
    example: {
      title: 'El oro antes del dato de inflación',
      body: [
        'Escenario 1: la inflación sale más alta de lo esperado → el oro podría moverse mucho; Aitor no entra en la media hora del dato y espera a que se calme.',
        'Escenario 2: sale como se esperaba → sigue con su plan normal. Escenario 3: sale más baja → igual que el 1. En ningún caso "apuesta" a un resultado.',
      ],
    },
    exercise: 'scenario-builder',
    mistakes: [
      'Estar seguro de lo que va a pasar.',
      'Tener solo un plan para el escenario que te gusta.',
      'Cambiar el plan en mitad del movimiento.',
    ],
    summary: [
      'Nadie sabe lo que va a pasar.',
      'Prepara 2 o 3 escenarios y qué harás en cada uno.',
      'Decide antes, no durante.',
    ],
    glossary: ['plan-de-trading', 'stop-loss'],
    questions: [
      { id: 'q-pes-1', type: 'tf', prompt: 'Un buen trader sabe con seguridad lo que va a hacer el mercado.', answer: false, explanation: 'Nadie lo sabe; se preparan para varios escenarios.', difficulty: 1 },
      { id: 'q-pes-2', type: 'mc', prompt: '¿Qué es pensar en escenarios?', options: ['Adivinar el precio exacto', 'Decidir de antemano qué harás en cada caso posible', 'Seguir lo que dice la tele', 'Operar sin plan'], answer: 1, explanation: 'Preparar respuestas antes de que pase.', difficulty: 1 },
      { id: 'q-pes-3', type: 'open', prompt: 'Escribe dos escenarios para tu próxima sesión de práctica y qué harás en cada uno.', model: 'Si el precio llega a mi zona y se cumple mi regla, entro con stop y 1 %. Si no llega, no opero y repaso una lección.', explanation: 'Con escenarios preparados, no improvisas.', difficulty: 1 },
    ],
    sources: [TETLOCK],
  },
]
