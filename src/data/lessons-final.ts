import type { Lesson } from './types'

// Niveles 5 y 6 · Pensar con datos y tu propio plan. Cierre del curso intensivo.
const TALEB = { name: 'Taleb, N. N. (2001). ¿Existe la suerte? Las trampas del azar. Paidós.' }
const KAHNEMAN = { name: 'Kahneman, D. (2011). Pensar rápido, pensar despacio. Debate.', note: 'La "ley de los pequeños números".' }
const BAILEY = { name: 'Bailey, D., Borwein, J., López de Prado, M. y Zhu, Q. (2014). Pseudo-Mathematics and Financial Charlatanism: The Effects of Backtest Overfitting. Notices of the AMS, 61(5).', url: 'https://doi.org/10.1090/noti1105' }
const LOPEZ = { name: 'López de Prado, M. (2018). Advances in Financial Machine Learning. Wiley.', note: 'Validación de estrategias y sobreajuste.' }
const THARP = { name: 'Tharp, V. (2006). Trade Your Way to Financial Freedom. McGraw-Hill.', note: 'Múltiplos de R, esperanza y plan de trading.' }
const STEENBARGER = { name: 'Steenbarger, B. (2009). The Daily Trading Coach. Wiley.' }
const DOUGLAS = { name: 'Douglas, M. (2000). Trading in the Zone. New York Institute of Finance.' }
const CNMV = { name: 'CNMV — Consultas a registros oficiales de entidades autorizadas y advertencias sobre entidades no autorizadas.', url: 'https://www.cnmv.es/portal/Consultas/BusquedaPorEntidad.aspx' }
const CNMV_CFD = { name: 'CNMV — Advertencias sobre productos complejos y CFD para inversores minoristas.', url: 'https://www.cnmv.es' }
const FGD = { name: 'Fondo de Garantía de Inversiones (FOGAIN) — Cobertura de hasta 100.000 € por inversor si una empresa de servicios de inversión no puede devolver efectivo o valores.', url: 'https://www.fogain.com' }

export const FINAL_LESSONS: Lesson[] = [
  // ---------- Tema 15 · Pensar con datos ----------
  {
    id: 'cua-probabilidad',
    module: 'cuantitativo',
    title: 'Probabilidad: lo que pasa a la larga',
    minutes: 11,
    objective: 'Entender que una ventaja pequeña solo se nota después de muchas repeticiones, y que a corto plazo manda el azar.',
    simple: [
      'La probabilidad dice cuántas veces pasa algo si lo repites muchas veces. Una moneda sale cara el 50 % de las veces… a la larga. En 10 lanzamientos pueden salir 7 caras sin que la moneda esté trucada.',
      'En trading pasa igual. Si tu forma de operar acierta el 55 % de las veces, en 10 operaciones puedes acertar 3 o 8. Solo después de muchas se acerca al 55 %.',
      'Por eso no se juzga una estrategia por una semana. Y por eso el tamaño de cada operación tiene que ser pequeño: para seguir en el juego el tiempo suficiente para que la ventaja se note.',
      'Lo que tú controlas es repetir bien el proceso. El resultado de cada operación suelta es, en buena parte, azar.',
    ],
    technical: [
      'La ley de los grandes números dice que la frecuencia observada se acerca a la probabilidad real al aumentar las repeticiones.',
      'La "ley de los pequeños números" (Kahneman y Tversky) es el error de sacar conclusiones fuertes con pocas observaciones.',
    ],
    example: {
      title: 'Lanzar monedas',
      body: [
        'Con 10 lanzamientos es normal ver entre 3 y 7 caras. Con 1.000, lo normal es estar muy cerca de 500.',
        'Si alguien te dice "mi sistema ha acertado 8 de 10", eso casi no dice nada. Si te dice "ha acertado 550 de 1.000 apuntadas", empieza a decir algo.',
      ],
    },
    exercise: 'coin-flips',
    mistakes: [
      'Cambiar de estrategia tras 5 operaciones malas.',
      'Creerse un genio tras 5 operaciones buenas.',
      'Arriesgar tanto que una mala racha te saca del juego antes de que la ventaja se note.',
    ],
    summary: [
      'La probabilidad se cumple a la larga, no en cada intento.',
      'Con pocas operaciones manda el azar.',
      'Riesgo pequeño para aguantar hasta que la ventaja se note.',
    ],
    glossary: ['tasa-de-acierto', 'esperanza-matematica', 'racha'],
    questions: [
      { id: 'q-cpr-1', type: 'tf', prompt: 'Si una moneda normal sale cara 7 veces de 10, está trucada seguro.', answer: false, explanation: 'Con 10 lanzamientos es un resultado bastante normal.', difficulty: 1 },
      { id: 'q-cpr-2', type: 'mc', prompt: '¿Qué dice más sobre una estrategia?', options: ['8 aciertos de 10', '550 aciertos de 1.000', 'Las dos igual', 'Ninguna'], answer: 1, explanation: 'Cuantas más repeticiones, menos pesa el azar.', difficulty: 1 },
      { id: 'q-cpr-3', type: 'mc', prompt: '¿Por qué conviene arriesgar poco por operación?', options: ['Para ganar menos', 'Para aguantar las rachas hasta que la ventaja se note', 'Porque lo obliga la ley', 'No conviene'], answer: 1, explanation: 'Sobrevivir a las rachas es la condición para que la probabilidad trabaje a tu favor.', difficulty: 1 },
    ],
    sources: [KAHNEMAN, TALEB],
  },
  {
    id: 'cua-muestras',
    module: 'cuantitativo',
    title: '¿Cuántas operaciones necesito para saber si funciona?',
    minutes: 11,
    objective: 'Saber que con 20 operaciones casi no se puede concluir nada y por qué hacen falta del orden de cien o más.',
    simple: [
      'Una muestra es el grupo de operaciones que usas para juzgar algo. Cuanto más pequeña, más te puede engañar.',
      'Una misma estrategia, con la misma ventaja, puede dar en 20 operaciones un resultado buenísimo a una persona y uno malísimo a otra. Solo por suerte.',
      'Con 100 o 200 operaciones bien apuntadas, los resultados de distintas personas se parecen mucho más, y ya puedes empezar a fiarte.',
      'Por eso en el curso insistimos tanto en la cuenta de práctica y en el diario: son la forma de juntar una muestra grande sin arriesgar dinero.',
    ],
    technical: [
      'El margen de error de una tasa de acierto va aproximadamente con 1 ÷ √n: con 25 operaciones es de unos ±20 puntos; con 400, de unos ±5.',
      'También importa que la muestra incluya distintos tipos de mercado (subidas, bajadas, de lado).',
    ],
    example: {
      title: 'Diez Aitors',
      body: [
        'Imagina diez personas con exactamente la misma estrategia. Tras 20 operaciones, una va ganando 12 R y otra pierde 6 R. ¿Es mejor la primera? No: es la misma estrategia.',
        'Tras 200 operaciones, casi todas están cerca del mismo resultado. El ejercicio te deja verlo.',
      ],
    },
    exercise: 'sample-size',
    mistakes: [
      'Sacar conclusiones con un mes de operaciones.',
      'Comparar tu resultado de 10 operaciones con el de otro.',
      'Juzgar una estrategia solo en un tipo de mercado.',
    ],
    summary: [
      'Muestras pequeñas engañan mucho.',
      'La misma estrategia da resultados muy distintos en 20 operaciones.',
      'Del orden de 100 o más para empezar a fiarte.',
    ],
    glossary: ['esperanza-matematica', 'r-multiplo'],
    questions: [
      { id: 'q-cmu-1', type: 'tf', prompt: 'Con 20 operaciones ya sabes con seguridad si una estrategia funciona.', answer: false, explanation: 'Con tan pocas, el azar pesa muchísimo.', difficulty: 1 },
      { id: 'q-cmu-2', type: 'mc', prompt: 'Dos personas usan la misma estrategia. Tras 20 operaciones una gana y otra pierde. ¿Por qué?', options: ['Una es más lista', 'Por azar: la muestra es pequeña', 'Por la hora', 'Imposible'], answer: 1, explanation: 'Con muestras pequeñas los resultados se dispersan mucho.', difficulty: 1 },
      { id: 'q-cmu-3', type: 'mc', prompt: '¿Para qué sirve la cuenta de práctica en este sentido?', options: ['Para nada', 'Para juntar muchas operaciones sin arriesgar dinero', 'Para ganar dinero real', 'Para cobrar comisiones'], answer: 1, explanation: 'Te deja acumular una muestra grande gratis.', difficulty: 1 },
    ],
    sources: [KAHNEMAN, THARP],
  },
  {
    id: 'cua-sobreajuste',
    module: 'cuantitativo',
    title: 'Probar con el pasado sin engañarte',
    minutes: 12,
    objective: 'Entender qué es probar una estrategia con datos pasados (backtesting) y el mayor peligro: el sobreajuste.',
    simple: [
      'Probar una estrategia con el pasado consiste en aplicar tus reglas a precios antiguos y ver qué habría pasado. Es útil, pero tiene una trampa enorme.',
      'Si pruebas muchas variantes (una media de 10, de 11, de 12…) y te quedas con la que mejor salió, casi siempre encontrarás una que en el pasado parece fantástica. Pero puede haber sido solo suerte.',
      'A eso se le llama sobreajuste: una regla hecha a medida del pasado que falla con datos nuevos. Es como aprenderse de memoria las respuestas de un examen: sacas un 10, pero no sabes la materia.',
      'La defensa básica: reserva una parte de los datos que no miras mientras diseñas. Al final pruebas ahí una sola vez. Si allí se hunde, la regla no valía.',
    ],
    technical: [
      'Esto se llama validación fuera de muestra. Variante más robusta: walk-forward (ir diseñando y probando por tramos sucesivos).',
      'Bailey, López de Prado y otros muestran que, con suficientes pruebas, encontrar un backtest espectacular en datos aleatorios es casi seguro.',
    ],
    example: {
      title: 'La media mágica',
      body: [
        'Aitor prueba 50 medias móviles en dos años de datos y encuentra que la de 37 sesiones "habría ganado un 40 %".',
        'La prueba en el año siguiente, que no había mirado, y pierde. La media 37 no tenía nada especial: fue la que mejor encajó por casualidad.',
      ],
    },
    exercise: 'overfit-lab',
    mistakes: [
      'Probar cientos de variantes y quedarte con la mejor.',
      'Olvidar los costes (spread, comisiones) en la prueba.',
      'Mirar los datos de prueba mientras diseñas.',
    ],
    summary: [
      'Probar con el pasado es útil pero engaña con facilidad.',
      'Sobreajuste = regla hecha a medida del pasado.',
      'Guarda datos que no mires y prueba ahí una sola vez.',
    ],
    glossary: ['esperanza-matematica', 'media-movil'],
    questions: [
      { id: 'q-cso-1', type: 'tf', prompt: 'Si una regla fue la mejor de 100 probadas en el pasado, seguro que funcionará en el futuro.', answer: false, explanation: 'Probablemente fue la que mejor encajó con el azar del pasado.', difficulty: 1 },
      { id: 'q-cso-2', type: 'mc', prompt: '¿Qué es la validación fuera de muestra?', options: ['Probar en datos que no usaste para diseñar', 'Probar dos veces lo mismo', 'Probar sin costes', 'Probar en otra plataforma'], answer: 0, explanation: 'Es la prueba de fuego contra el sobreajuste.', difficulty: 2 },
      { id: 'q-cso-3', type: 'mc', prompt: 'El sobreajuste se parece a…', options: ['Estudiar bien la materia', 'Aprenderse de memoria las respuestas de un examen', 'Hacer deporte', 'Ahorrar'], answer: 1, explanation: 'Sacas buena nota en ese examen, pero fallas en uno nuevo.', difficulty: 1 },
    ],
    sources: [BAILEY, LOPEZ],
  },
  {
    id: 'psi-largo-plazo',
    module: 'psicologia',
    title: 'Júzgate por cien operaciones, no por una',
    minutes: 9,
    objective: 'Medirte por cómo sigues tu proceso a lo largo de muchas operaciones, y no por cómo te ha ido hoy.',
    simple: [
      'Con lo que has visto en este tema, ya sabes que una operación sola no dice casi nada. Tampoco un día, ni una semana.',
      'Aun así, la cabeza se fija en lo último que pasó: si hoy has perdido, sientes que no vales; si has ganado, que eres un crack. Las dos cosas son igual de falsas.',
      'Cambia la pregunta. En lugar de "¿he ganado hoy?", pregúntate "¿he seguido mi plan hoy?". Eso sí depende de ti y eso sí se puede mejorar día a día.',
      'Cada semana, mira tu diario con calma: cuántas operaciones cumplían el plan, cuál ha sido tu resultado medio en R y qué emoción se repite.',
    ],
    technical: [
      'El sesgo de recencia da más peso a lo último que ha pasado. Medir con métricas acumuladas (esperanza en R, cumplimiento del plan) lo compensa.',
      'Muchos entrenadores de traders recomiendan evaluar por bloques de 20 operaciones y revisar el proceso, no cada resultado.',
    ],
    example: {
      title: 'Dos semanas',
      body: [
        'Semana 1: Aitor gana 3 R, pero se saltó el plan dos veces. Semana 2: pierde 1 R, pero cumplió el plan en todas.',
        '¿Qué semana fue mejor? La segunda. Repetir la segunda cien veces le llevará más lejos que repetir la primera.',
      ],
    },
    exercise: 'classify-judgment',
    mistakes: [
      'Hundirse por una mala operación.',
      'Subir el tamaño tras una buena semana.',
      'Revisar el diario solo cuando las cosas van mal.',
    ],
    summary: [
      'Una operación sola no dice casi nada.',
      'Pregunta clave: ¿he seguido mi plan?',
      'Revisa cada semana con datos, no con el estado de ánimo.',
    ],
    glossary: ['sesgo-de-recencia', 'plan-de-trading', 'r-multiplo'],
    questions: [
      { id: 'q-plp-1', type: 'mc', prompt: '¿Qué semana es mejor a largo plazo?', options: ['Gané 3 R saltándome el plan', 'Perdí 1 R cumpliendo el plan', 'Las dos igual', 'Ninguna'], answer: 1, explanation: 'El proceso bien hecho, repetido, es lo que da resultados.', difficulty: 1 },
      { id: 'q-plp-2', type: 'tf', prompt: 'Tras una buena semana conviene subir el tamaño de las operaciones.', answer: false, explanation: 'Una semana es muy poca muestra; el tamaño lo marca tu plan.', difficulty: 1 },
      { id: 'q-plp-3', type: 'open', prompt: '¿Qué pregunta te harás al final de cada sesión?', model: '"¿He seguido mi plan?" y, si no, "¿qué me lo impidió y qué haré la próxima vez?".', explanation: 'Medir el proceso te hace mejorar de verdad.', difficulty: 1 },
    ],
    sources: [STEENBARGER, DOUGLAS],
  },

  // ---------- Tema 16 · Tu propio plan ----------
  {
    id: 'ava-estrategia',
    module: 'avanzado',
    title: 'Crea tu estrategia: reglas que cualquiera podría seguir',
    minutes: 12,
    objective: 'Escribir una estrategia sencilla con reglas tan claras que otra persona podría aplicarlas igual que tú.',
    simple: [
      'Una estrategia es un conjunto de reglas: qué miras, cuándo entras, dónde pones el stop, dónde sales y cuánto arriesgas.',
      'La prueba de una buena regla: si se la das a otra persona, haría exactamente lo mismo que tú. "Compro cuando lo vea claro" no vale. "Compro si la vela diaria cierra por encima de la media de 50 y del último máximo" sí vale.',
      'Empieza con algo muy simple, que entiendas y que encaje con tu horario. Ya has visto todas las piezas en el curso: tendencia, zonas, ATR, tamaño de posición.',
      'Una estrategia no es para siempre: la pruebas en la cuenta de práctica, apuntas cada operación y, tras muchas, decides si la mantienes, la ajustas un poco o la descartas.',
    ],
    technical: [
      'Las reglas deben poder comprobarse con los datos disponibles en ese momento (sin mirar el futuro) e incluir costes.',
      'Cada regla que añades debe tener un motivo. Más reglas no es mejor; aumenta el riesgo de sobreajuste.',
    ],
    example: {
      title: 'La estrategia de práctica de Aitor',
      body: [
        'Mercado: EUR/USD, velas diarias. Entrada: si cierra por encima de la media de 50 y del máximo de las últimas 20 velas. Stop: 2 ATR por debajo de la entrada. Salida: a 2 R o si cierra por debajo de la media de 50. Riesgo: 0,5 % por operación.',
        'No es una estrategia "ganadora" garantizada: es una regla clara para practicar, medir y aprender.',
      ],
    },
    exercise: 'classify-rules',
    mistakes: [
      'Reglas vagas: "cuando lo vea claro", "si parece que sube".',
      'Copiar una estrategia de redes sin entenderla.',
      'Cambiar las reglas cada pocas operaciones.',
    ],
    summary: [
      'Estrategia = reglas de entrada, stop, salida y riesgo.',
      'Una regla clara la aplicaría igual cualquier persona.',
      'Simple, probada en práctica y revisada con muchas operaciones.',
    ],
    glossary: ['plan-de-trading', 'stop-loss', 'atr', 'media-movil'],
    questions: [
      { id: 'q-aes-1', type: 'mc', prompt: '¿Qué regla es clara?', options: ['Compro cuando lo vea claro', 'Compro si la vela diaria cierra por encima de la media de 50', 'Compro si tengo buena sensación', 'Compro si sube mucho'], answer: 1, explanation: 'Cualquiera la aplicaría igual.', difficulty: 1 },
      { id: 'q-aes-2', type: 'tf', prompt: 'Cuantas más reglas tenga una estrategia, mejor funcionará.', answer: false, explanation: 'Más reglas aumentan el riesgo de sobreajuste.', difficulty: 2 },
      { id: 'q-aes-3', type: 'open', prompt: 'Escribe tu regla de entrada de forma que otra persona pudiera seguirla.', model: 'Ejemplo: "Compro si la vela diaria cierra por encima de la media de 50 sesiones y por encima del máximo de las últimas 20 velas".', explanation: 'Si hay que interpretar, no es una regla clara.', difficulty: 2 },
    ],
    sources: [THARP],
  },
  {
    id: 'ava-plan',
    module: 'avanzado',
    title: 'Tu plan de trading en una página',
    minutes: 11,
    objective: 'Juntar todo lo aprendido en un plan escrito de una página que guíe cada sesión.',
    simple: [
      'El plan de trading es tu manual personal. Recoge en una página todo lo que has ido decidiendo durante el curso.',
      'Incluye: qué mercados y temporalidad, tu estrategia (entrada, stop y salida), cuánto arriesgas por operación, tus límites diarios, tu rutina y qué haces los días de noticias.',
      'Escrito es mucho más fuerte que en la cabeza: en los momentos de nervios no tienes que pensar, solo leer.',
      'Revísalo cada mes, no cada día. Los cambios se hacen en frío, con el diario delante, nunca en mitad de una operación.',
    ],
    technical: [
      'Un plan completo cubre: mercado, horario, configuración de entrada, gestión (stop, salida, parciales), tamaño, límites (diarios y de drawdown), rutina y revisión.',
      'Los límites de drawdown ("si la cuenta cae un 10 %, paro y reviso") protegen de rachas largas.',
    ],
    example: {
      title: 'Un plan de una página',
      body: [
        'Mercados: EUR/USD y un ETF del S&P 500. Temporalidad: diaria. Horario: lunes, miércoles y sábado, 18:00. Riesgo: 0,5 %. Máximo 2 operaciones al día; paro tras 2 pérdidas seguidas. Si la cuenta cae un 10 %, dejo de operar y reviso.',
        'Días de noticias fuertes: no entro media hora antes. Rutina: charla diaria, plan, calendario, operar solo si se cumple, diario.',
      ],
    },
    exercise: 'plan-page',
    mistakes: [
      'Tener el plan solo en la cabeza.',
      'Cambiar el plan en caliente después de una pérdida.',
      'Un plan tan largo que nunca lo lees.',
    ],
    summary: [
      'El plan es tu manual en una página.',
      'Escrito, a la vista y revisado cada mes.',
      'Los cambios, en frío y con datos.',
    ],
    glossary: ['plan-de-trading', 'drawdown', 'cortacircuitos'],
    questions: [
      { id: 'q-apl-1', type: 'tf', prompt: 'Es buena idea cambiar el plan justo después de una pérdida grande.', answer: false, explanation: 'Los cambios se hacen en frío, con datos.', difficulty: 1 },
      { id: 'q-apl-2', type: 'mc', prompt: '¿Cada cuánto conviene revisar el plan?', options: ['Cada operación', 'Cada mes, con el diario delante', 'Nunca', 'Cada hora'], answer: 1, explanation: 'Con suficientes operaciones para ver algo.', difficulty: 1 },
      { id: 'q-apl-3', type: 'mc', prompt: '¿Qué protege un límite de drawdown?', options: ['De pagar comisiones', 'De rachas largas que dañan mucho la cuenta', 'De la inflación', 'De nada'], answer: 1, explanation: 'Te obliga a parar y revisar antes de que el daño sea grande.', difficulty: 2 },
    ],
    sources: [THARP, STEENBARGER],
  },
  {
    id: 'ava-revision',
    module: 'avanzado',
    title: 'Revisar tu diario: los números que importan',
    minutes: 11,
    objective: 'Calcular y entender las métricas básicas de tu diario para saber qué mejorar.',
    simple: [
      'El diario es donde apuntas cada operación: qué hiciste, por qué, el resultado en R y cómo te sentías. Revisarlo es donde de verdad se aprende.',
      'Cuatro números bastan para empezar: cuántas operaciones has hecho, qué porcentaje ganas, cuál es tu resultado medio por operación en R y qué porcentaje cumplía tu plan.',
      'Luego busca patrones: ¿pierdes más ciertos días u horas? ¿Las operaciones fuera del plan salen peor? ¿Alguna emoción se repite antes de las malas?',
      'Elige una sola cosa que mejorar cada semana. Una. Si intentas cambiarlo todo a la vez, no cambiarás nada.',
    ],
    technical: [
      'Esperanza en R = media de los resultados en R. Profit factor = suma de ganancias ÷ suma de pérdidas.',
      'La sección Diario de la web calcula estas métricas automáticamente a partir de tus operaciones apuntadas.',
    ],
    example: {
      title: 'Diez operaciones de práctica',
      body: [
        'Resultados: +2, −1, −1, +2, −1, +2, −1, −1, +2, −1 R. Acierto: 40 %. Media: +0,2 R por operación.',
        'Aunque falla más de lo que acierta, de media gana, porque cuando gana, gana el doble de lo que pierde. Eso es lo que muestra el ejercicio.',
      ],
    },
    exercise: 'journal-review',
    mistakes: [
      'Apuntar solo las operaciones buenas.',
      'Mirar solo el dinero ganado y no el cumplimiento del plan.',
      'Querer mejorar diez cosas a la vez.',
    ],
    summary: [
      'Cuatro números: operaciones, acierto, media en R y cumplimiento del plan.',
      'Busca patrones de días, horas y emociones.',
      'Una mejora por semana.',
    ],
    glossary: ['r-multiplo', 'tasa-de-acierto', 'esperanza-matematica', 'profit-factor'],
    questions: [
      { id: 'q-are-1', type: 'num', prompt: 'Resultados: +2, −1, +2, −1 R. ¿Cuál es la media por operación en R?', answer: 0.5, tolerance: 0.01, unit: 'R', explanation: '(2 − 1 + 2 − 1) ÷ 4 = 0,5 R.', difficulty: 1 },
      { id: 'q-are-2', type: 'tf', prompt: 'Se puede ganar dinero acertando menos del 50 % de las veces.', answer: true, explanation: 'Si las ganancias son mayores que las pérdidas, sí.', difficulty: 1 },
      { id: 'q-are-3', type: 'mc', prompt: '¿Cuántas cosas conviene mejorar cada semana?', options: ['Todas a la vez', 'Una', 'Ninguna', 'Diez'], answer: 1, explanation: 'Una cada vez, para poder medir si funciona.', difficulty: 1 },
    ],
    sources: [THARP, STEENBARGER],
  },
  {
    id: 'ava-dinero-real',
    module: 'avanzado',
    title: '¿Cuándo pasar a dinero real? Requisitos y cómo empezar',
    minutes: 12,
    objective: 'Saber qué condiciones conviene cumplir antes de usar dinero real y cómo dar ese paso con seguridad.',
    simple: [
      'No hay prisa. El dinero real no hace mejor a nadie: solo hace que los errores cuesten. Antes de dar el paso, conviene tener pruebas, no ganas.',
      'Pruebas razonables: muchas operaciones de práctica apuntadas (del orden de cien), cumpliendo el plan casi siempre, con un resultado medio positivo después de costes, y un plan escrito que entiendes.',
      'Elige un bróker autorizado: compruébalo en los registros de la CNMV (o del supervisor de su país europeo). Desconfía de quien te llame o te escriba ofreciendo invertir, y de las promesas de ganancias.',
      'Empieza con muy poco dinero, uno que puedas perder sin que te afecte, y con un riesgo por operación aún más pequeño que en práctica. El primer objetivo con dinero real no es ganar: es comprobar que sigues tu plan igual que antes.',
    ],
    technical: [
      'Con dinero real aparecen emociones que la práctica no tiene. Es habitual que el cumplimiento del plan baje al principio; por eso se empieza pequeño.',
      'Si una empresa de servicios de inversión española quiebra y no puede devolver tu dinero o tus valores, el FOGAIN cubre hasta 100.000 € por inversor. No cubre las pérdidas por invertir.',
      'Los CFD y productos apalancados están desaconsejados por la CNMV para la mayoría de minoristas. Para empezar, mejor productos sin apalancamiento.',
    ],
    example: {
      title: 'El primer mes real de Aitor',
      body: [
        'Tras 120 operaciones de práctica, cumpliendo el plan el 92 % de las veces y con +0,15 R de media, Aitor abre cuenta en un bróker que ha comprobado en la CNMV.',
        'Mete 500 € que puede permitirse perder, arriesga un 0,5 % por operación y sigue su diario igual. Al mes revisa: ¿ha cumplido el plan igual que en práctica? Esa es la única pregunta.',
      ],
    },
    exercise: 'ready-check',
    mistakes: [
      'Pasar a real por aburrimiento o por una buena racha en práctica.',
      'Abrir cuenta en una plataforma que te contactó por redes o teléfono.',
      'Empezar con dinero que necesitas o con apalancamiento alto.',
    ],
    summary: [
      'Pasa a real con pruebas, no con ganas.',
      'Bróker comprobado en la CNMV; desconfía de quien te busca a ti.',
      'Empieza muy pequeño: el objetivo es seguir tu plan igual.',
    ],
    glossary: ['broker', 'chiringuito', 'apalancamiento', 'cfd'],
    questions: [
      { id: 'q-adr-1', type: 'mc', prompt: '¿Dónde compruebas si un bróker está autorizado en España?', options: ['En sus anuncios', 'En los registros de la CNMV', 'En un foro', 'Preguntando a un amigo'], answer: 1, explanation: 'La CNMV publica las entidades autorizadas y las advertencias.', difficulty: 1 },
      { id: 'q-adr-2', type: 'tf', prompt: 'El FOGAIN te devuelve lo que pierdas invirtiendo.', answer: false, explanation: 'Cubre si la entidad quiebra y no devuelve tu dinero o valores, no las pérdidas de inversión.', difficulty: 2 },
      { id: 'q-adr-3', type: 'mc', prompt: '¿Cuál es el primer objetivo con dinero real?', options: ['Ganar mucho rápido', 'Comprobar que sigues el plan igual que en práctica', 'Probar el máximo apalancamiento', 'Recuperar el tiempo perdido'], answer: 1, explanation: 'Las emociones cambian con dinero real; lo primero es ver que mantienes el proceso.', difficulty: 1 },
    ],
    sources: [CNMV, FGD, CNMV_CFD],
  },
  {
    id: 'psi-proceso',
    module: 'psicologia',
    title: 'El trader que quieres ser',
    minutes: 10,
    objective: 'Cerrar el curso definiendo cómo quieres comportarte como trader y comprometerte con tu proceso.',
    simple: [
      'Has llegado al final del curso. Ya sabes más que la mayoría de gente que abre una cuenta para operar: cómo funcionan los mercados, cómo controlar el riesgo, cómo leer un gráfico y la economía, y, sobre todo, cómo funciona tu cabeza.',
      'A partir de aquí, lo que marca la diferencia no es saber más, sino hacer siempre lo mismo bien: charla diaria, plan, operar solo lo que toca, diario y revisión.',
      'Piensa en qué tipo de trader quieres ser. No en cuánto quieres ganar, sino en cómo quieres comportarte: paciente, disciplinado, honesto contigo mismo, que respeta su riesgo.',
      'Habrá días malos. Muchos. Lo que te define no es no tenerlos, sino volver al día siguiente a tu proceso. Tu esfuerzo no pasa de largo.',
    ],
    technical: [
      'Las metas de proceso (lo que haces) se mantienen mejor y generan menos ansiedad que las de resultado (cuánto ganas), que dependen en parte del azar.',
      'Escribir compromisos concretos y revisarlos periódicamente aumenta la probabilidad de cumplirlos.',
    ],
    example: {
      title: 'La carta de Aitor',
      body: [
        '"Quiero ser un trader que respeta su 0,5 %, que no opera cuando la charla dice pausa y que apunta todo, también lo que no le gusta. Si un día me salto el plan, no me castigo: lo apunto y vuelvo al día siguiente."',
        'La guarda en su cuaderno y la relee cada mes al revisar su plan.',
      ],
    },
    exercise: 'future-letter',
    mistakes: [
      'Pensar que terminar el curso es terminar de aprender.',
      'Medirte solo por el dinero.',
      'Abandonar después de una mala racha.',
    ],
    summary: [
      'Lo que marca la diferencia es repetir bien tu proceso.',
      'Define cómo quieres comportarte, no cuánto ganar.',
      'Los días malos llegan; volver a tu proceso es lo que cuenta.',
    ],
    glossary: ['plan-de-trading', 'cortacircuitos'],
    questions: [
      { id: 'q-ppr-1', type: 'mc', prompt: '¿Qué tipo de meta depende más de ti?', options: ['Ganar 1.000 € al mes', 'Cumplir mi plan en el 90 % de las operaciones', 'Que el oro suba', 'No perder nunca'], answer: 1, explanation: 'Las metas de proceso dependen de ti; las de resultado, en parte del azar.', difficulty: 1 },
      { id: 'q-ppr-2', type: 'tf', prompt: 'Un buen trader no tiene días malos.', answer: false, explanation: 'Todos los tienen; la diferencia es cómo vuelven a su proceso.', difficulty: 1 },
      { id: 'q-ppr-3', type: 'open', prompt: 'En una frase: ¿qué trader quieres ser?', model: 'Ejemplo: "Uno paciente que respeta su riesgo, sigue su plan y apunta todo, también los errores".', explanation: 'Tenerlo escrito te sirve de brújula en los días difíciles.', difficulty: 1 },
    ],
    sources: [DOUGLAS, STEENBARGER],
  },
]
