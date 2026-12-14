import type { Lesson } from './types'

const KT1979 = { name: 'Kahneman, D. y Tversky, A. (1979). Prospect Theory: An Analysis of Decision under Risk. Econometrica, 47(2), 263–291.', url: 'https://doi.org/10.2307/1914185' }
const TK1974 = { name: 'Tversky, A. y Kahneman, D. (1974). Judgment under Uncertainty: Heuristics and Biases. Science, 185(4157), 1124–1131.', url: 'https://doi.org/10.1126/science.185.4157.1124' }
const BO2000 = { name: 'Barber, B. y Odean, T. (2000). Trading Is Hazardous to Your Wealth. The Journal of Finance, 55(2), 773–806.', url: 'https://doi.org/10.1111/0022-1082.00226' }
const DOUGLAS = { name: 'Douglas, M. (2000). Trading in the Zone. New York Institute of Finance.', note: 'Libro de divulgación sobre mentalidad probabilística.' }
const SO1985 = { name: 'Shefrin, H. y Statman, M. (1985). The Disposition to Sell Winners Too Early and Ride Losers Too Long. The Journal of Finance, 40(3), 777–790.', url: 'https://doi.org/10.1111/j.1540-6261.1985.tb05002.x' }
const CNMV = { name: 'CNMV — Comisión Nacional del Mercado de Valores, sección del inversor (guías y alertas).', url: 'https://www.cnmv.es' }

export const PSYCH_LESSONS: Lesson[] = [
  {
    id: 'psi-decision-resultado',
    module: 'psicologia',
    title: 'Buena decisión frente a buen resultado',
    minutes: 12,
    objective: 'Separar la calidad de una decisión del resultado de una operación concreta, que siempre incluye azar.',
    simple: [
      'Imagina que juegas a lanzar una moneda trucada que sale cara el 60 % de las veces y apuestas a cara. Es una buena decisión. Aun así, perderás 4 de cada 10 lanzamientos. Esa pérdida no significa que te hayas equivocado.',
      'En trading pasa lo mismo: una operación bien planificada puede salir mal y una operación impulsiva puede salir bien por suerte. Si juzgas tus decisiones solo por el resultado, aprenderás las lecciones equivocadas.',
      'Por eso en Aitors Trading se evalúa el proceso: ¿seguiste el plan?, ¿el riesgo era el correcto?, ¿la idea estaba bien argumentada? El dinero ganado o perdido en una sola operación dice muy poco.',
    ],
    technical: [
      'El resultado de una operación es una variable aleatoria. Una estrategia con esperanza positiva produce una distribución de resultados con muchas pérdidas individuales. Solo en una muestra grande la media se acerca a la esperanza (ley de los grandes números).',
      'Evaluar por resultados introduce "sesgo de resultado" (outcome bias): se refuerzan conductas que coincidieron con ganancias aunque fueran malas decisiones, y se abandonan procesos correctos tras rachas negativas normales.',
      'Métrica de proceso recomendada: porcentaje de operaciones que cumplen el plan y riesgo realmente asumido frente al planificado, medidos en el diario.',
    ],
    example: {
      title: 'Dos operaciones, dos lecturas',
      body: [
        'Operación A: Aitor sigue su plan, arriesga el 1 % y el precio toca su stop. Resultado: −1 R. Decisión: correcta.',
        'Operación B: entra sin plan tras ver una vela grande, sin stop, y el precio le da la razón. Resultado: +3 R. Decisión: mala. Si repite B muchas veces, una sola operación sin stop puede borrar meses de trabajo.',
      ],
    },
    exercise: 'decision-outcome',
    mistakes: [
      'Cambiar de estrategia después de 3 o 4 pérdidas seguidas que eran estadísticamente normales.',
      'Sentirse "buen trader" tras una ganancia obtenida saltándose las reglas.',
      'Medir el progreso por euros ganados en una semana.',
    ],
    summary: [
      'Resultado = decisión + azar. En pocas operaciones domina el azar.',
      'Evalúa cada operación por el cumplimiento del plan, no por si ganó.',
      'Las conclusiones sobre una estrategia necesitan muestras grandes.',
    ],
    glossary: ['esperanza-matematica', 'r-multiplo', 'plan-de-trading'],
    questions: [
      { id: 'q-psi1-1', type: 'tf', prompt: 'Si una operación que seguía el plan termina en pérdida, significa que la decisión fue mala.', answer: false, explanation: 'Una decisión correcta puede perder por azar. La calidad se mide por el proceso (plan, riesgo, argumentos), no por el resultado de una sola operación.', difficulty: 1 },
      { id: 'q-psi1-2', type: 'mc', prompt: '¿Qué conducta refuerza el "sesgo de resultado"?', options: ['Revisar el cumplimiento del plan en cada operación', 'Repetir una entrada impulsiva porque la última vez salió bien', 'Mantener el mismo riesgo tras una pérdida', 'Esperar una muestra grande antes de juzgar una estrategia'], answer: 1, explanation: 'El sesgo de resultado consiste en valorar una decisión por cómo salió. Repetir algo impulsivo porque ganó es el ejemplo típico.', difficulty: 1 },
      { id: 'q-psi1-3', type: 'mc', prompt: 'Una estrategia acierta el 60 % de las veces. ¿Qué es más probable en 10 operaciones?', options: ['Ganar exactamente 6', 'No perder ninguna', 'Que el número de aciertos se aleje de 6 en una o más operaciones', 'Perder siempre las 4 primeras'], answer: 2, explanation: 'Con 10 operaciones, la probabilidad de obtener exactamente 6 aciertos es solo ≈ 25 %. Lo normal es alejarse de la media; por eso las muestras pequeñas engañan.', difficulty: 2 },
      { id: 'q-psi1-4', type: 'open', prompt: 'Describe con tus palabras cómo evaluarías una operación ganadora que no seguía tu plan.', model: 'La consideraría un error de proceso aunque haya ganado: no cumplía las reglas, el riesgo no estaba controlado y repetirla aumenta la probabilidad de pérdidas grandes. La registraría en el diario como incumplimiento y analizaría qué me llevó a saltarme el plan.', explanation: 'Lo importante es no dejar que la ganancia tape el error de proceso.', difficulty: 2 },
    ],
    sources: [DOUGLAS, TK1974],
  },
  {
    id: 'psi-expectativas',
    module: 'psicologia',
    title: 'Expectativas realistas y diferencia con las apuestas',
    minutes: 14,
    objective: 'Conocer qué resultados son realistas al aprender trading y reconocer cuándo la operativa se parece a una apuesta.',
    simple: [
      'En redes sociales se ven capturas de ganancias enormes. No se ven las cuentas que se vaciaron. Solo hablan los que (de momento) ganan; a esto se le llama sesgo de supervivencia.',
      'Los estudios con datos reales muestran que la mayoría de inversores particulares que operan con mucha frecuencia obtienen peores resultados que si no hubieran hecho nada. En algunos productos con mucho riesgo (los CFD), los brókers europeos están obligados a publicar qué porcentaje de sus clientes minoristas pierde dinero, y suele ser la mayoría.',
      'Una operativa se parece a una apuesta cuando no hay plan escrito, el tamaño cambia según el ánimo, se busca "recuperar" o se opera por la emoción del momento. La diferencia con el trading serio no es el mercado, es el proceso.',
    ],
    technical: [
      'Barber y Odean (2000) analizaron 66.465 hogares entre 1991 y 1996: el 20 % que más operaba obtuvo una rentabilidad anual neta del 11,4 % frente al 17,9 % del mercado. La rotación y los costes explican gran parte de la diferencia.',
      'Desde 2018, por las medidas de ESMA adoptadas en España por la CNMV, los proveedores de CFD deben mostrar a los minoristas el porcentaje de cuentas que pierden dinero con su producto.',
      'Señales de conducta de juego: aumentar el tamaño tras pérdidas, operar para sentir emoción, ocultar resultados, dificultad para parar, pensar en el trading de forma constante. Si aparecen, lo prudente es parar y, si hace falta, pedir ayuda profesional (en España existen servicios públicos de salud y asociaciones especializadas en juego).',
    ],
    example: {
      title: 'Un objetivo realista para el primer año',
      body: [
        'Objetivo poco útil: "ganar 1.000 € al mes".',
        'Objetivo útil: "completar los módulos de psicología y riesgo, registrar 100 operaciones simuladas con un cumplimiento del plan superior al 90 % y no superar nunca el 1 % de riesgo por operación".',
      ],
    },
    exercise: 'classify-expectations',
    mistakes: [
      'Fijar objetivos de dinero mensual en lugar de objetivos de proceso.',
      'Creer que un curso o un indicador garantiza resultados.',
      'Pasar a dinero real antes de tener una muestra amplia en la cuenta de práctica.',
    ],
    summary: [
      'Las ganancias que ves en redes están filtradas por el sesgo de supervivencia.',
      'Operar mucho suele empeorar los resultados por costes y malas decisiones.',
      'Sin plan, sin límite de riesgo y con ganas de recuperar, el trading se convierte en apuesta.',
    ],
    glossary: ['sesgo-de-supervivencia', 'overtrading', 'cfd'],
    questions: [
      { id: 'q-psi2-1', type: 'mc', prompt: 'Según Barber y Odean (2000), los hogares que más operaban…', options: ['Batían al mercado gracias a su experiencia', 'Obtenían peores resultados netos que el mercado', 'Tenían los mismos resultados que el resto', 'No pagaban comisiones'], answer: 1, explanation: 'El quintil que más operaba obtuvo 11,4 % anual frente al 17,9 % del mercado: más actividad no significó mejores resultados.', difficulty: 1 },
      { id: 'q-psi2-2', type: 'tf', prompt: 'Aumentar el tamaño de la posición para recuperar rápido una pérdida es una señal de conducta de apuesta.', answer: true, explanation: 'Es uno de los indicadores más claros: el tamaño deja de depender del plan y pasa a depender de la emoción.', difficulty: 1 },
      { id: 'q-psi2-3', type: 'mc', prompt: '¿Cuál es un objetivo de proceso?', options: ['Ganar 500 € esta semana', 'Duplicar la cuenta en 6 meses', 'Cumplir el plan en el 90 % de las operaciones del mes', 'Acertar 8 de cada 10 operaciones'], answer: 2, explanation: 'Los objetivos de proceso dependen de ti (cumplir reglas). Los de resultado dependen también del mercado y del azar.', difficulty: 1 },
      { id: 'q-psi2-4', type: 'tf', prompt: 'Las capturas de ganancias de redes sociales son una muestra representativa de los resultados de quienes hacen trading.', answer: false, explanation: 'Sesgo de supervivencia: se publican las ganancias y se ocultan las pérdidas y las cuentas cerradas.', difficulty: 1 },
    ],
    sources: [BO2000, CNMV, { name: 'ESMA — Product intervention measures on CFDs and binary options (2018).', url: 'https://www.esma.europa.eu' }],
  },
  {
    id: 'psi-aversion-perdidas',
    module: 'psicologia',
    title: 'Aversión a las pérdidas y efecto disposición',
    minutes: 12,
    objective: 'Entender por qué tendemos a cerrar pronto las ganancias y aguantar las pérdidas, y cómo evitarlo con reglas.',
    simple: [
      'Perder 100 € duele más de lo que alegra ganar 100 €. Esto está medido en experimentos: el dolor de una pérdida pesa aproximadamente el doble que la satisfacción de una ganancia equivalente.',
      'En trading esto produce un error muy típico: cerrar las operaciones ganadoras enseguida "para asegurar" y dejar correr las perdedoras "a ver si vuelve". El resultado son ganancias pequeñas y pérdidas grandes.',
      'La solución no es fuerza de voluntad, son reglas decididas antes de entrar: dónde está el stop, dónde está el objetivo y qué haría que cambies de idea.',
    ],
    technical: [
      'La teoría prospectiva (Kahneman y Tversky, 1979) describe una función de valor cóncava en ganancias, convexa en pérdidas y más pronunciada en pérdidas (aversión a las pérdidas).',
      'Shefrin y Statman (1985) llamaron "efecto disposición" a la tendencia a vender demasiado pronto los activos con ganancias y mantener demasiado tiempo los que tienen pérdidas.',
      'Consecuencia cuantitativa: si la ganancia media cae y la pérdida media sube, la tasa de acierto necesaria para no perder aumenta (1 / (1 + RR)).',
    ],
    example: {
      title: 'Cómo destruye la esperanza',
      body: [
        'Plan: arriesgar 1 R para ganar 2 R con un 40 % de acierto → esperanza +0,2 R por operación.',
        'Con efecto disposición: cierra las ganadoras en +1 R y mueve el stop hasta −1,5 R. Con el mismo 40 % de acierto: 0,4 × 1 − 0,6 × 1,5 = −0,5 R por operación.',
      ],
    },
    exercise: 'expectancy',
    mistakes: ['Mover el stop alejándolo cuando el precio se acerca.', 'Cerrar una ganadora sin motivo del plan "por miedo a devolverlo".', 'Promediar a la baja una posición perdedora sin que estuviera previsto.'],
    summary: ['Las pérdidas pesan psicológicamente más que las ganancias.', 'El efecto disposición recorta ganancias y agranda pérdidas.', 'Stop y objetivo se deciden antes de entrar y no se alejan después.'],
    glossary: ['stop-loss', 'take-profit', 'ratio-beneficio-riesgo'],
    questions: [
      { id: 'q-psi3-1', type: 'mc', prompt: 'El efecto disposición consiste en…', options: ['Vender pronto lo que gana y mantener lo que pierde', 'Comprar solo activos con tendencia', 'Disponer siempre de liquidez', 'Diversificar entre muchos activos'], answer: 0, explanation: 'Shefrin y Statman (1985) describieron esta tendencia a materializar ganancias pronto y aplazar las pérdidas.', difficulty: 1 },
      { id: 'q-psi3-2', type: 'num', prompt: 'Con 40 % de acierto, ganancia media 1 R y pérdida media 1,5 R, ¿cuál es la esperanza por operación en R?', answer: -0.5, tolerance: 0.01, unit: 'R', explanation: '0,4 × 1 − 0,6 × 1,5 = 0,4 − 0,9 = −0,5 R.', difficulty: 2 },
      { id: 'q-psi3-3', type: 'tf', prompt: 'Alejar el stop cuando el precio se acerca es una forma razonable de "dar espacio" a la operación.', answer: false, explanation: 'Si no estaba previsto en el plan, alejar el stop aumenta el riesgo asumido después de entrar y es una manifestación de aversión a las pérdidas.', difficulty: 1 },
    ],
    sources: [KT1979, SO1985],
  },
  {
    id: 'psi-fomo-overtrading',
    module: 'psicologia',
    title: 'FOMO, impulsividad y overtrading',
    minutes: 11,
    objective: 'Reconocer la urgencia por entrar y el exceso de operaciones, y aplicar frenos concretos.',
    simple: [
      'FOMO (fear of missing out) es el miedo a quedarse fuera de un movimiento. Ves que el precio sube con fuerza, sientes que "se va sin ti" y entras tarde, sin plan y sin haber decidido bien dónde salir si sale mal.',
      'El overtrading es operar más de lo que tu plan justifica: por aburrimiento, por recuperar o por la sensación de que "hay que estar dentro". Cada operación extra suma costes y decisiones de peor calidad.',
      'Antídotos: una lista de comprobación antes de cada operación, un número máximo de operaciones al día y la regla de esperar 5 minutos antes de entrar si sientes urgencia.',
    ],
    technical: [
      'Cada operación tiene un coste esperado (spread, comisiones y deslizamiento). Si la ventaja por operación es pequeña, multiplicar operaciones de baja calidad puede volver negativa la esperanza total.',
      'La impulsividad aumenta tras estímulos de alta saliencia (movimientos bruscos, notificaciones, noticias). Reducir estímulos (alertas, redes) reduce entradas no planificadas.',
    ],
    example: { title: 'El coste del exceso', body: ['20 operaciones al mes con un coste medio de 0,1 R suponen 2 R al mes solo en costes. Si la ventaja real de las operaciones de calidad es 0,15 R, las 10 operaciones extra "por aburrimiento" pueden comerse todo el beneficio esperado.'] },
    exercise: 'costs',
    mistakes: ['Entrar después de un movimiento grande sin un nivel de invalidación claro.', 'Tener alertas de precio de muchos activos activadas todo el día.', 'Medir la dedicación por número de operaciones.'],
    summary: ['La urgencia por entrar es una señal para frenar, no para actuar.', 'Limita las operaciones diarias en tu plan de disciplina.', 'Usa la lista de comprobación antes de cada operación.'],
    glossary: ['overtrading', 'fomo', 'deslizamiento'],
    questions: [
      { id: 'q-psi4-1', type: 'mc', prompt: '¿Qué medida reduce mejor el overtrading?', options: ['Usar más indicadores', 'Un máximo de operaciones diarias escrito en el plan', 'Operar más temporalidades', 'Aumentar el apalancamiento'], answer: 1, explanation: 'Un límite explícito y medible actúa como freno, y el diario puede detectar si se incumple.', difficulty: 1 },
      { id: 'q-psi4-2', type: 'num', prompt: 'Si cada operación cuesta de media 0,1 R, ¿cuánto R pierdes en costes con 30 operaciones al mes?', answer: 3, tolerance: 0.01, unit: 'R', explanation: '30 × 0,1 R = 3 R al mes solo en costes.', difficulty: 1 },
      { id: 'q-psi4-3', type: 'tf', prompt: 'Sentir urgencia por entrar es una buena señal de que la oportunidad es clara.', answer: false, explanation: 'La urgencia emocional no aporta información sobre el mercado; suele indicar FOMO.', difficulty: 1 },
    ],
    sources: [BO2000, DOUGLAS],
  },
  {
    id: 'psi-revenge-rachas',
    module: 'psicologia',
    title: 'Revenge trading y gestión de rachas',
    minutes: 13,
    objective: 'Saber qué hacer tras varias pérdidas seguidas (y tras varias ganancias) sin dejar que la emoción tome el control.',
    simple: [
      'El revenge trading es operar para "vengarse" del mercado tras una pérdida: entrar enseguida, con más tamaño y menos análisis. Es una de las formas más rápidas de convertir una mala racha normal en un desastre.',
      'Las rachas son normales. Con un 50 % de acierto, en 100 operaciones es muy probable (alrededor del 80 %) sufrir al menos una racha de 5 pérdidas seguidas. No significa que la estrategia haya dejado de funcionar.',
      'Las rachas buenas también son peligrosas: producen exceso de confianza y ganas de subir el riesgo. La regla es la misma en ambos casos: el tamaño lo decide el plan, no el estado de ánimo.',
    ],
    technical: [
      'La probabilidad de al menos una racha de k pérdidas en n operaciones independientes puede calcularse exactamente con programación dinámica; la calculadora de rachas del Centro de riesgos lo hace con tus datos.',
      'Un "cortacircuitos" es una regla predefinida que detiene la sesión: p. ej. parar tras 2 pérdidas seguidas o tras perder 2 R en el día. Elimina la decisión en el peor momento emocional.',
    ],
    example: { title: 'Cortacircuitos en acción', body: ['Plan de Aitor: parar tras 2 pérdidas seguidas. Martes: −1 R, −1 R. Siente frustración y ve "una entrada clarísima". La regla decide por él: cierra la plataforma, registra la reflexión en el diario emocional y revisa al día siguiente si la entrada cumplía el plan.'] },
    exercise: 'streak',
    mistakes: ['Duplicar el tamaño tras una pérdida para recuperar.', 'Cambiar de estrategia en mitad de una racha normal.', 'Subir el riesgo después de una racha ganadora.'],
    summary: ['Las rachas de pérdidas son estadísticamente esperables.', 'Define cortacircuitos antes de operar.', 'El tamaño nunca depende de cómo te sientes.'],
    glossary: ['revenge-trading', 'drawdown', 'racha'],
    questions: [
      { id: 'q-psi5-1', type: 'tf', prompt: 'Con un 50 % de acierto, una racha de 5 pérdidas seguidas en 100 operaciones es muy improbable.', answer: false, explanation: 'La probabilidad exacta es de aproximadamente el 81 %. Es lo esperable, no una anomalía.', difficulty: 2 },
      { id: 'q-psi5-2', type: 'mc', prompt: 'Tras dos pérdidas seguidas y sintiéndote frustrado, lo más coherente con la gestión de riesgo es…', options: ['Abrir una operación con el doble de tamaño', 'Aplicar el cortacircuitos y parar la sesión', 'Cambiar a una temporalidad más baja para recuperar antes', 'Quitar el stop para no volver a perder'], answer: 1, explanation: 'Parar evita que la emoción decida. Las otras opciones aumentan el riesgo precisamente en el peor momento.', difficulty: 1 },
      { id: 'q-psi5-3', type: 'mc', prompt: 'Después de 6 ganancias seguidas, ¿qué riesgo es mayor?', options: ['Ninguno, la estrategia está validada', 'Exceso de confianza y subida del riesgo', 'Que el bróker cierre la cuenta', 'Que el mercado cierre'], answer: 1, explanation: '6 operaciones no validan nada estadísticamente; la racha positiva tienta a aumentar el riesgo.', difficulty: 1 },
    ],
    sources: [DOUGLAS, { name: 'Cálculo propio: probabilidad exacta de rachas (función probLosingStreak, verificada con tests frente a enumeración exhaustiva).' }],
  },
  {
    id: 'psi-sesgos',
    module: 'psicologia',
    title: 'Sesgos cognitivos: confirmación, recencia, falacia del jugador y exceso de confianza',
    minutes: 15,
    objective: 'Identificar los sesgos que más distorsionan el análisis y aplicar técnicas para contrarrestarlos.',
    simple: [
      'Sesgo de confirmación: buscas solo la información que te da la razón. Si crees que algo va a subir, solo ves argumentos alcistas.',
      'Sesgo de recencia: das demasiado peso a lo último que ha pasado. Tres días de subida te hacen pensar que "ahora siempre sube".',
      'Falacia del jugador: creer que después de varias pérdidas "ya toca ganar". Si las operaciones son independientes, el pasado no cambia la probabilidad de la siguiente.',
      'Exceso de confianza: sobrestimar tu capacidad, sobre todo tras ganar. Se combate midiendo: el diario dice la verdad sobre tus resultados.',
    ],
    technical: [
      'Tversky y Kahneman (1974) describieron la heurística de representatividad, base de la falacia del jugador y de ver patrones en el ruido.',
      'Contramedidas: escribir el escenario contrario antes de entrar (pre-mortem), definir la invalidación, comparar con una referencia base y usar muestras grandes en lugar de casos recientes.',
    ],
    example: { title: 'Pre-mortem en 2 minutos', body: ['Antes de comprar, Aitor escribe: "Si esta operación sale mal, lo más probable es que sea porque… el soporte ya se rompió dos veces esta semana y hay datos de inflación mañana". Si el pre-mortem es convincente, no entra.'] },
    exercise: 'classify-bias',
    mistakes: ['Leer solo análisis que coinciden con tu idea.', 'Pensar que tras 4 pérdidas la quinta "tiene que" ganar.', 'Concluir que una estrategia funciona por las últimas 5 operaciones.'],
    summary: ['Busca activamente argumentos en contra de tu idea.', 'Las operaciones independientes no "se compensan".', 'Mide antes de confiar.'],
    glossary: ['sesgo-de-confirmacion', 'falacia-del-jugador', 'sesgo-de-recencia'],
    questions: [
      { id: 'q-psi6-1', type: 'mc', prompt: 'Tras 4 pérdidas seguidas piensas "la siguiente seguro que gana". ¿Qué sesgo es?', options: ['Sesgo de confirmación', 'Falacia del jugador', 'Aversión a las pérdidas', 'Sesgo de supervivencia'], answer: 1, explanation: 'La falacia del jugador supone que resultados independientes se compensan a corto plazo.', difficulty: 1 },
      { id: 'q-psi6-2', type: 'mc', prompt: '¿Qué técnica contrarresta mejor el sesgo de confirmación?', options: ['Leer más análisis alcistas', 'Escribir el escenario en contra antes de entrar', 'Operar con más tamaño', 'Usar una temporalidad más baja'], answer: 1, explanation: 'El pre-mortem obliga a considerar la evidencia contraria.', difficulty: 1 },
      { id: 'q-psi6-3', type: 'tf', prompt: 'El sesgo de recencia hace sobrevalorar lo ocurrido recientemente frente a la historia más larga.', answer: true, explanation: 'Correcto: se extrapola lo reciente como si fuera la norma.', difficulty: 1 },
    ],
    sources: [TK1974, KT1979],
  },
  {
    id: 'psi-plan-disciplina',
    module: 'psicologia',
    title: 'Plan de disciplina y rutina de sesión',
    minutes: 12,
    objective: 'Construir un plan personal con reglas medibles y una rutina antes, durante y después de cada sesión.',
    simple: [
      'La disciplina no es "tener fuerza de voluntad", es decidir las reglas cuando estás tranquilo para no tener que decidir cuando estás nervioso.',
      'Un buen plan tiene reglas que se pueden comprobar: "máximo 3 operaciones al día", "riesgo máximo 1 %", "paro tras 2 pérdidas seguidas", "no opero 15 minutos antes de noticias importantes".',
      'Rutina recomendada: chequeo emocional antes de empezar, lista de comprobación antes de cada operación, registro en el diario al cerrar y revisión semanal.',
    ],
    technical: [
      'Las reglas deben ser observables en el diario para poder auditar su cumplimiento: el Detector de incumplimientos de Aitors Trading compara tus registros con tu plan.',
      'Revisión con datos: cuando una regla se incumple con frecuencia, se analiza la causa (cansancio, horario, emoción) y se ajusta el entorno, no solo la intención.',
    ],
    example: { title: 'Plan mínimo de Aitor (ejemplo editable)', body: ['Riesgo por operación: 1 %. Máximo 3 operaciones al día. Paro tras 2 pérdidas seguidas o −2 R en el día. Solo opero en la sesión que he elegido. No opero si el chequeo emocional recomienda pausa.'] },
    exercise: 'plan-builder',
    mistakes: ['Reglas vagas ("operar con cuidado").', 'Cambiar el plan en mitad de una sesión.', 'No revisar nunca si se cumple.'],
    summary: ['Reglas claras, medibles y escritas.', 'Rutina antes, durante y después.', 'Auditoría semanal del cumplimiento.'],
    glossary: ['plan-de-trading', 'cortacircuitos'],
    questions: [
      { id: 'q-psi7-1', type: 'mc', prompt: '¿Cuál es una regla medible?', options: ['Operar con calma', 'No arriesgar más del 1 % por operación', 'Ser disciplinado', 'Evitar los malos días'], answer: 1, explanation: 'Solo una regla con un umbral concreto puede comprobarse en el diario.', difficulty: 1 },
      { id: 'q-psi7-2', type: 'tf', prompt: 'Lo ideal es ajustar las reglas del plan durante la sesión según cómo vaya el día.', answer: false, explanation: 'El plan se modifica fuera de la sesión, en frío y con datos de la revisión.', difficulty: 1 },
      { id: 'q-psi7-3', type: 'open', prompt: 'Escribe tres reglas medibles para tu propio plan.', model: 'Ejemplo: 1) Riesgo máximo del 1 % por operación. 2) Máximo 3 operaciones por día. 3) Paro la sesión tras 2 pérdidas seguidas o −2 R.', explanation: 'Comprueba que cada regla tiene un número o condición verificable.', difficulty: 2 },
    ],
    sources: [DOUGLAS],
  },
]
